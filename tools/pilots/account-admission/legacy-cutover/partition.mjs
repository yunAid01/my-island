// The old archive validator can normalize orphan styles. Inspect raw archive
// structure FIRST so no hidden history disappears silently during a migration.
import {createHash} from 'node:crypto'
import {inflateRawSync} from 'node:zlib'
import {unpack} from '../../../../server/village-rows.js'
import {legacyAccountMigrationReport} from '../../../../server/account-profile-migration.js'
import {splitAccountProfile,joinAccountProfile} from '../../../../server/account-profile-fields.js'
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
export const digest=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex')
const assertSafe=raw=>{
 const known=new Set(['owner','visitor','letters','farm','letterStyles','gifts','cardRooms'])
 if(Object.keys(raw).some(k=>!known.has(k)))throw Error('Unsupported archive sidecar')
 if(!Array.isArray(raw.letters)||raw.letters.length||raw.farm!==null||
  Object.hasOwn(raw,'letterStyles')||Object.hasOwn(raw,'gifts')||Object.hasOwn(raw,'cardRooms'))
  throw Error('Unmigrated private/shared sidecar')
 for(const r of [raw.owner,raw.visitor])if(!r||Object.keys(r).some(k=>k!=='state'&&k!=='revision'))throw Error('Unknown logical record field')
}
export function partitionLegacy(rows,mapping,sourceDigests){
 const plan=legacyAccountMigrationReport(rows,mapping)
 if(!Array.isArray(sourceDigests)||sourceDigests.length!==2||digest(plan.sourceRows)!==digest(sourceDigests))
  throw Error('Physical source revision/digest changed')
 for(const row of rows)if(row.state?.archiveV1!==undefined){
  if(Object.keys(row.state).some(k=>!['version','role','archiveV1'].includes(k)))throw Error('Unknown physical archive field')
  assertSafe(JSON.parse(inflateRawSync(Buffer.from(row.state.archiveV1,'base64'),{maxOutputLength:192*1024}).toString('utf8')))
 }
 const legacy=rows.map((r,i)=>unpack(i,r))
 return mapping.map((m,role)=>{
  const record=legacy[role%2][role<2?'owner':'visitor']
  if(!record.state||record.revision<1||Object.hasOwn(record.state,'post'))throw Error('Original record missing or private post needs separate transaction')
  const partition=splitAccountProfile(record.state,role%2)
  if(!partition||digest(joinAccountProfile(partition.assets,partition.estate,role%2))!==digest(record.state))throw Error('Lossy profile partition')
  return {accountId:m.accountId,role,revision:record.revision,...partition}
 })
}
