import {createHash} from 'node:crypto'
import {unpack} from './village-rows.js'
import {legacyAccountMigrationReport} from './account-profile-migration.js'
import {cardRooms} from './online-cards-runtime.js'
import {validGifts} from '../src/world/gifts/gift-store.js'
const count=v=>Number.isSafeInteger(v)&&v>=0
const exact=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
const digest=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex')
const receipt=v=>Array.isArray(v)&&v.length===3&&v.every(count)
const plot=v=>exact(v,['dug','crop','watered'])&&typeof v.dug==='boolean'&&Number.isInteger(v.crop)&&v.crop>=-1&&v.crop<=2&&
 Number.isSafeInteger(v.watered)&&v.watered>=-1&&(v.crop===-1?v.watered===-1:v.dug)
function garden(value){
 if(value===null)return null
 if(!exact(value,['revision','plots','receipts'])||!count(value.revision)||value.revision<1||
  !Array.isArray(value.plots)||value.plots.length!==4||!value.plots.every(plot)||
  !Array.isArray(value.receipts)||value.receipts.length!==2||!value.receipts.every(receipt))throw Error('Invalid legacy garden snapshot')
 return structuredClone(value)
}
// PRIVATE migration preparation only. No DB writes, no public projection of
// raw card/gift payloads. The separate owner garden snapshot is mandatory:
// null is an explicit operator-confirmed absent row, not a guessed default.
export function legacySidecarPlan(source,mapping){
 if(!exact(source,['rows','sourceRowDigests','ownerGarden','ownerGardenDigest']))throw Error('Owner garden snapshot required')
 const {rows,ownerGarden}=source,report=legacyAccountMigrationReport(rows,mapping)
 if(!Array.isArray(source.sourceRowDigests)||source.sourceRowDigests.length!==2||report.sourceRows.some((v,i)=>v!==source.sourceRowDigests[i]))throw Error('Physical source row digest changed')
 const owner=garden(ownerGarden)
 if(source.ownerGardenDigest!==digest(owner))throw Error('Owner garden digest changed')
 const data=rows.map((row,i)=>unpack(i,row)),worldId='janghowon'
 const ids=mapping.map(x=>x.accountId),mail=[],seen=new Set(),ledgers=[]
 function letter(kind,id,role,to,text,time,style){
  const key=kind+':'+id
  if(seen.has(key)||!ids[role]||!ids[to]||role===to)throw Error('Invalid or duplicate legacy letter')
  seen.add(key);mail.push({kind,id,worldId,from:ids[role],to:ids[to],text,time,...(style===undefined?{}:{style})})
 }
 for(const [slot,row] of data.entries()){
  for(const l of row.letters)letter('village',l.id,l.role,l.to,l.text,l.time,row.letterStyles?.[l.id])
  for(const l of row.owner.state?.post?.letters??[])letter('couple',l.id,slot,slot^1,l.text,l.time)
 }
 // Owner and former guest beds are historically separate. Do not merge
 // their crops or combine receipts: each past actor's paid counts survive.
 for(const [kind,ledger,start] of [['owner',owner,0],['guest',garden(data[0].farm),2]]){
  if(!ledger)continue
  const paid=ledger.receipts.map((received,j)=>{
   const role=start+j,record=role<2?data[role%2].owner:data[role%2].visitor
   const settled=record.state?.receipts
   const safe=receipt(settled)&&settled.every((n,i)=>n<=received[i])
   return {accountId:ids[role],received:structuredClone(received),settled:receipt(settled)?structuredClone(settled):null,
    reconciliationReady:safe,uncredited:safe?received.map((n,i)=>n-settled[i]):null}
  })
  ledgers.push({kind,worldId,revision:ledger.revision,plots:ledger.plots,paid})
 }
 const gifts=data[0].gifts,cards=data[0].cardRooms
 if(gifts!==undefined&&!validGifts(gifts)||!cardRooms(cards))throw Error('Invalid legacy shared state')
 const shared={worldId,seatAccountIds:ids,
  ...(gifts===undefined?{}:{gifts:structuredClone(gifts)}),...(cards===undefined?{}:{cards:structuredClone(cards)})}
 return {version:1,activationReady:false,sourceRows:report.sourceRows,ownerGardenDigest:source.ownerGardenDigest,
  mail,ledgers,shared,integrity:{mail:digest(mail),ledgers:digest(ledgers),shared:digest(shared)},
  blockers:['cross-project durable writer fence and transaction receipt','canonical garden ownership and single payout reconciliation',
   'private account mail API','canonical gift/card membership runtime']}
}
export function legacySidecarSourceFingerprint(rows,ownerGarden){
 if(!Array.isArray(rows)||rows.length!==2)throw Error('Both physical rows required')
 for(const [slot,row] of rows.entries())unpack(slot,row)
 return {sourceRowDigests:rows.map(digest),ownerGardenDigest:digest(garden(ownerGarden))}
}
// Only caller-verified account identity may call this projection. Raw mail and
// shared hidden cards must remain in an operator/private store, not browser.
export function legacyMailProjection(plan,accountId,worldId){
 if(!plan||plan.version!==1||worldId!=='janghowon'||!plan.shared.seatAccountIds.includes(accountId))return []
 return plan.mail.filter(m=>m.worldId===worldId&&(m.from===accountId||m.to===accountId)).map(m=>structuredClone(m))
}
