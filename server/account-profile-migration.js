import {createHash} from 'node:crypto'
import {unpack} from './village-rows.js'
import {joinAccountProfile,splitAccountProfile} from './account-profile-fields.js'
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
const digest=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex')
// First inventory the exact source revisions/digests. The operator must confirm
// each identity (including both former guest owners) out of band against this
// immutable source snapshot, not infer personal identity from a seat label.
export function legacyAccountSourceInventory(rows){
 if(!Array.isArray(rows)||rows.length!==2)throw Error('Both physical rows required')
 const legacy=rows.map((r,i)=>unpack(i,r))
 return Array.from({length:4},(_,role)=>{
  const data=legacy[role%2],record=role<2?data.owner:data.visitor
  return {legacyRole:role,sourceRevision:record.revision,sourceDigest:digest(record.state),present:record.state!==null}
 })
}
// Read-only plan: operator supplies BOTH physical legacy rows and an explicit,
// reviewed four-role mapping to empty canonical targets. No raw profile,
// balances, passwords, letters or target identifiers leave this report.
export function legacyAccountMigrationReport(rows,mapping){
 if(!Array.isArray(rows)||rows.length!==2||!Array.isArray(mapping)||mapping.length!==4||
  !mapping.every((m,i)=>m?.legacyRole===i&&m.worldId==='janghowon'&&m.role===i&&uuid(m.accountId)&&m.confirmed===true&&m.targetEmpty===true)||
  new Set(mapping.map(m=>m.accountId)).size!==4)throw Error('Explicit one-to-one mapping and empty targets required')
 const inventory=legacyAccountSourceInventory(rows)
 if(mapping.some((m,i)=>m.sourceRevision!==inventory[i].sourceRevision||m.sourceDigest!==inventory[i].sourceDigest))throw Error('Source revision or digest changed')
 const legacy=rows.map((r,i)=>unpack(i,r)),records=[]
 for(const [role,m] of mapping.entries()){
  const data=legacy[role%2],source=role<2?data.owner:data.visitor
  if(!source.state){records.push({role,status:'missing-record',revision:source.revision});continue}
  const state=structuredClone(source.state),slot=role%2,post=state.post
  delete state.post // Existing private letters are held for a separate, approved migration.
  const split=splitAccountProfile(state,slot)
  const restored=split&&joinAccountProfile(split.assets,split.estate,slot)
  if(!restored||digest(restored)!==digest(state))throw Error('Profile split loses legacy data')
  records.push({role,status:'validated',revision:source.revision,targetDigest:digest(m.accountId),
   sourceDigest:digest(source.state),assetsDigest:digest(split.assets),estateDigest:digest(split.estate),
   excludedPrivatePost:post!==undefined,legacyReceiptsStored:state.receipts!==undefined})
 }
 return {dryRun:true,activationReady:false,sourceRows:rows.map(digest),records,
  sidecars:{letters:legacy.reduce((n,r)=>n+r.letters.length,0),farm:legacy.some(r=>r.farm!==null),
   gifts:legacy.some(r=>r.gifts!==undefined),cards:legacy.some(r=>r.cardRooms?.length>0)},
  needsSeparateMigration:['legacy shared garden/receipts','mail and private letters','card/gift sidecars','approved immutable source revision fence']}
}
