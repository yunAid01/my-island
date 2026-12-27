// Synthetic local split-cluster transfer; no operator credentials or live DB.
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto'
import {digest} from './partition.mjs'
import {reconcileLegacyReceipts} from './legacy-reconcile.mjs'
import {legacySidecarPlan,legacySidecarSourceFingerprint} from '../../../../server/account-legacy-sidecars.js'
import {unpack} from '../../../../server/village-rows.js'
import {splitAccountProfile,joinAccountProfile} from '../../../../server/account-profile-fields.js'
const max=4*1024*1024
export const fingerprint=async db=>Object.values((await db.query("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")).rows[0])[0]
export function local(db){
 if(process.env.VERCEL_ENV==='production'||typeof db?.dumpDataDir!=='function'||typeof db?.execProtocol!=='function')throw Error('Local synthetic PGlite only')
}
export const rows=async(db,sql,p=[])=> (await db.query(sql,p)).rows
export const one=async(db,sql,p)=>Object.values((await rows(db,sql,p))[0])[0]
export const sourceTables=['profiles','gardens','world_profiles','world_leases','common_free_fields','common_fixed_gardens']
export const targetTables=['accounts','memberships','worlds','sessions','leases','realtime_grants','receipts','personal_progress','estates','world_state','realtime_gate']
export async function sourceSnapshot(db){
 const physical=await rows(db,"select to_jsonb(p) raw from island_private.profiles p where scope='production' order by role_id")
 if(physical.length!==2||physical.some((r,i)=>r.raw.role_id!==i))throw Error('Both physical rows required')
 const garden=await rows(db,"select to_jsonb(g) raw from island_private.gardens g where scope='production'")
 return {physical:physical.map(r=>r.raw),ownerGarden:garden[0]?.raw??null}
}
export function prepare(raw,mapping,pins){
 const records=raw.physical.map(r=>({revision:r.revision,state:r.state})),g=raw.ownerGarden
 const ownerGarden=g?{revision:g.revision,plots:g.plots,receipts:g.receipts}:null
 const source={rows:records,ownerGarden,...legacySidecarSourceFingerprint(records,ownerGarden)}
 if(pins.snapshotDigest!==digest(raw)||digest(pins.sourceRowDigests)!==digest(source.sourceRowDigests)||pins.ownerGardenDigest!==source.ownerGardenDigest)
  throw Error('Source pins changed')
 const plan=legacySidecarPlan(source,mapping),legacy=records.map((r,i)=>unpack(i,r))
 const partitions=mapping.map((m,role)=>{
  const p=legacy[role%2][role<2?'owner':'visitor']
  if(!p.state||p.revision<1)throw Error('Original profile missing')
  const state=structuredClone(p.state);delete state.post
  const split=splitAccountProfile(state,role%2)
  if(!split||digest(joinAccountProfile(split.assets,split.estate,role%2))!==digest(state))throw Error('Lossy profile conversion')
  return {role,accountId:m.accountId,revision:p.revision,...split}
 })
 return {plan,partitions:reconcileLegacyReceipts(plan,partitions)}
}
const aad=(source,target)=>Buffer.from(JSON.stringify(['local-island-transfer-v1',source,target]))
export function encrypt(bundle,key){
 if(!Buffer.isBuffer(key)||key.length!==32)throw Error('Invalid transfer key')
 const raw=Buffer.from(JSON.stringify(bundle));if(raw.length>max)throw Error('Transfer too large')
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
 cipher.setAAD(aad(bundle.source,bundle.target))
 const ciphertext=Buffer.concat([cipher.update(raw),cipher.final()]).toString('base64')
 return {source:bundle.source,target:bundle.target,iv:iv.toString('hex'),ciphertext,authTag:cipher.getAuthTag().toString('hex')}
}
export function decrypt(envelope,key,expectedTarget){
 if(envelope?.target!==expectedTarget||!Buffer.isBuffer(key)||key.length!==32||
  !/^[0-9a-f]{64}$/.test(envelope?.source)||! /^[0-9a-f]{24}$/.test(envelope?.iv)||! /^[0-9a-f]{32}$/.test(envelope?.authTag)||
  typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>max*2)throw Error('Invalid transfer envelope')
 const cipher=createDecipheriv('aes-256-gcm',key,Buffer.from(envelope.iv,'hex'))
 cipher.setAAD(aad(envelope.source,envelope.target));cipher.setAuthTag(Buffer.from(envelope.authTag,'hex'))
 const raw=Buffer.concat([cipher.update(Buffer.from(envelope.ciphertext,'base64')),cipher.final()])
 if(raw.length>max)throw Error('Transfer too large')
 const value=JSON.parse(raw.toString('utf8'))
 if(value.source!==envelope.source||value.target!==expectedTarget||value.version!==1)throw Error('Transfer identity differs')
 return value
}
