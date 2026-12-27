// Local PGlite-only private immutable archival proof. No live migration.
import {digest} from './partition.mjs'
import {legacySidecarPlan,legacySidecarSourceFingerprint} from '../../../../server/account-legacy-sidecars.js'
const schema='island_sidecar_proof',target='island_account_draft'
const owners=['jiwon','yejin','hyoseon','hyerin']
function local(db){
 if(typeof db?.exec!=='function'||typeof db?.query!=='function'||typeof db.dumpDataDir!=='function'||typeof db.execProtocol!=='function'||process.env.VERCEL_ENV==='production')
  throw Error('Local PGlite synthetic proof required')
}
const rows=async(db,sql,p=[])=> (await db.query(sql,p)).rows
const one=async(db,sql,p)=>Object.values((await rows(db,sql,p))[0])[0]
async function snapshot(db){
 // Preserve physical row JSON including saved_at and encoded archive bytes.
 const physical=await rows(db,"select to_jsonb(p) as raw from island_private.profiles p where scope='production' order by role_id")
 if(physical.length!==2||physical.some((v,i)=>v.raw.role_id!==i))throw Error('Both source rows required')
 const garden=await rows(db,"select to_jsonb(g) as raw from island_private.gardens g where scope='production'")
 return {physical:physical.map(v=>v.raw),ownerGarden: garden[0]?.raw??null}
}
function sidecarSource(raw){
 const rows=raw.physical.map(v=>({revision:v.revision,state:v.state}))
 const ownerGarden=raw.ownerGarden&&{
  revision:raw.ownerGarden.revision,plots:raw.ownerGarden.plots,receipts:raw.ownerGarden.receipts
 }
 return {rows,ownerGarden,...legacySidecarSourceFingerprint(rows,ownerGarden)}
}
// This may be exported to a private operator review only, not public admission.
// No raw text, account IDs, cards or balances in inventory or readback output.
export async function localSidecarInventory(db){
 local(db)
 const raw=await snapshot(db),source=sidecarSource(raw)
 return {snapshotDigest:digest(raw),sourceRowDigests:source.sourceRowDigests,ownerGardenDigest:source.ownerGardenDigest}
}
function planFor(raw,mapping,pins){
 const source=sidecarSource(raw)
 if(!pins||pins.snapshotDigest!==digest(raw)||digest(pins.sourceRowDigests)!==digest(source.sourceRowDigests)||
  pins.ownerGardenDigest!==source.ownerGardenDigest)throw Error('Pinned source snapshot changed')
 return legacySidecarPlan(source,mapping)
}
function receiptFor(raw,mapping,plan){
 return {source_digest:digest(raw),mapping_digest:digest(mapping),plan_digest:digest(plan),integrity:plan.integrity}
}
async function checkClosed(db,mapping){
 for(const t of ['accounts','memberships','worlds']){
  if(await one(db,'select exists(select from '+target+'.'+t+' where enabled)'))throw Error('Target enabled')
 }
 for(const t of ['sessions','leases','realtime_grants','receipts','personal_progress','estates']){
  if(await one(db,'select exists(select from '+target+'.'+t+')'))throw Error('Target not empty')
 }
 if(await one(db,'select enabled from '+target+'.realtime_gate where singleton')!==false)throw Error('Realtime enabled')
 if(await one(db,"select exists(select from "+target+".world_state where revision<>0 or state<>'{}'::jsonb)"))throw Error('Target world not empty')
 for(const [role,m] of mapping.entries()){
  if(await one(db,'select count(*)::int from '+target+'.memberships m join '+target+'.accounts a using(account_id,member_key) where m.world_id=$1 and m.seat=$2 and m.account_id=$3 and m.member_key=$4',
   ['janghowon',role,m.accountId,owners[role]])!==1)throw Error('Canonical membership mismatch')
 }
 // Unknown sidecars in independent new tables are not silently ignored.
 for(const t of ['world_profiles','world_leases','common_free_fields','common_fixed_gardens']){
  if(await one(db,"select exists(select from island_private."+t+" where scope='production')"))throw Error('Unarchived alternate legacy state')
 }
}
async function existing(db){
 const a=(await rows(db,'select * from '+schema+'.archive where singleton'))[0]
 const r=(await rows(db,'select source_digest,mapping_digest,plan_digest,integrity from '+schema+'.receipt where singleton'))[0]
 if(Boolean(a)!==Boolean(r))throw Error('Archive receipt incomplete')
 return a?{a,r}:null
}
function metadata(plan,r,replay){
 return {activationReady:false,sourceDigest:r.source_digest,mappingDigest:r.mapping_digest,planDigest:r.plan_digest,
  integrity:r.integrity,mailCount:plan.mail.length,ledgerCount:plan.ledgers.length,
  giftCount:plan.shared.gifts?.parcels.length??0,cardRoomCount:plan.shared.cards?.length??0,replay}
}
function readExact(stored,raw,mapping,plan){
 const r=receiptFor(raw,mapping,plan)
 if(digest(stored.a.source_snapshot)!==r.source_digest||digest(stored.a.account_mapping)!==r.mapping_digest||
  digest(stored.a.sidecar_plan)!==r.plan_digest||digest(stored.r)!==digest(r))
  throw Error('Private archive readback differs; no repair')
 return r
}
export async function localArchiveSidecars(db,mapping,pins){
 local(db);await db.exec('begin')
 try{
  await db.exec('lock table '+['profiles','gardens','world_profiles','world_leases','common_free_fields','common_fixed_gardens'].map(t=>'island_private.'+t).join(',')+' in share mode')
  await db.exec('lock table '+['accounts','memberships','worlds','sessions','leases','realtime_grants','receipts','personal_progress','estates','world_state','realtime_gate'].map(t=>target+'.'+t).join(',')+' in share mode')
  await db.exec('lock table '+schema+'.archive,'+schema+'.receipt in access exclusive mode')
  const raw=await snapshot(db),plan=planFor(raw,mapping,pins)
  await checkClosed(db,mapping)
  const old=await existing(db),r=receiptFor(raw,mapping,plan)
  if(old)readExact(old,raw,mapping,plan)
  else{
   await db.query('insert into '+schema+'.archive values(true,$1,$2,$3)',[raw,JSON.stringify(mapping),plan])
   await db.query('insert into '+schema+'.receipt values(true,$1,$2,$3,$4)',[r.source_digest,r.mapping_digest,r.plan_digest,r.integrity])
   readExact(await existing(db),raw,mapping,plan)
  }
  await db.exec('commit');return metadata(plan,r,!!old)
 }catch(error){await db.exec('rollback');throw error}
}
export async function localSidecarReadback(db){
 local(db)
 const old=await existing(db)
 if(!old)throw Error('No archived receipt')
 const {source_snapshot:raw,account_mapping:mapping}=old.a
 const source=sidecarSource(raw),plan=legacySidecarPlan(source,mapping)
 return metadata(plan,readExact(old,raw,mapping,plan),true)
}
