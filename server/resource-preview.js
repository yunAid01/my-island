import {createHash} from 'node:crypto'
import frozen from './resource-catalog-v1.json' with {type:'json'}
import {catalog,fresh,valid,propose,redeem,regrowth} from './resource-rules.js'
import {pack,unpack} from './village-rows.js'

const safe=n=>Number.isSafeInteger(n)&&n>=0
const sites=catalog(frozen.sites)
const fingerprint=createHash('sha256').update(JSON.stringify([...sites.values()])).digest('hex')
if(fingerprint!==frozen.fingerprint)throw Error('Resource catalogue fingerprint mismatch')
export const previewCatalogue={fingerprint,sites}
import {previewResourcesEnabled} from './resource-flags.js'
export {previewResourcesEnabled} from './resource-flags.js'
const fields=(v,...keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export function resourceCommand(v){
 return fields(v,'op')&&v.op==='read'||fields(v,'op','id','generation')&&v.op==='take'&&typeof v.id==='string'&&v.id.length<=80&&safe(v.generation)
}
const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_resource_preview_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
export async function resourceRpc(key,player,command,request=fetch){
 const reply=await request(endpoint,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
  headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({access_key:key,player,...command})})
 if(!reply.ok)throw Error('Resource storage unavailable')
 return reply.json()
}
function validateRow(row){
 if(!safe(row?.now)||!safe(row?.resource_revision)||!safe(row?.profile_revision)||!Object.hasOwn(row,'profile_state')||
  (row.resource_revision===0)!==(row.resource_state===null))throw Error('Invalid resource snapshot')
 const r=row.resource_state
 if(r!==null&&(!fields(r,'fingerprint','availableAt','world')||r.fingerprint!==fingerprint||!safe(r.availableAt)||!valid(r.world,sites,4)))throw Error('Invalid resource catalogue/state')
}
const response=(r,record,player,now,changed)=>({status:200,data:{now,availableAt:r.availableAt,revision:r.world.revision,
 resources:r.world.resources,receipt:r.world.receipts[player],profileRevision:record.revision,home:record.state?.home??null,changed}})
// Read and CAS both the shared resource ledger and the caller's existing profile
// archive. Receipt credit is within the same SQL transaction; never return a
// successful award before that transaction confirms. The saved last spot is
// client-authored, not server-authoritative movement: preview validation only.
export async function resourceTransaction(key,player,command,rpc=resourceRpc){
 if(!previewResourcesEnabled())return {status:503}
 if(!Number.isInteger(player)||player<0||player>3||!resourceCommand(command))return {status:400}
 for(let attempt=0;attempt<5;attempt++){
  const row=await rpc(key,player,{operation:'read'})
  validateRow(row)
  const slot=player%2,data=unpack(slot,{state:row.profile_state,revision:row.profile_revision})
  const record=player<2?data.owner:data.visitor
  const existing=row.resource_state
  if(existing===null){
   const next={fingerprint,availableAt:row.now+regrowth.tree,world:fresh(4,sites)}
   const saved=await rpc(key,player,{operation:'init',expected_resource_revision:0,new_resources:next})
   if(saved?.conflict===true||saved?.ok===true)continue
   throw Error('Invalid resource initialization')
  }
  if(command.op==='read')return response(existing,record,player,row.now,false)
  if(row.now<existing.availableAt)return {status:423,data:{availableAt:existing.availableAt}}
  if(!record.state||!safe(record.revision+1))return {status:409}
  const home=record.state.home,spot=record.state.spot
  const next=propose(existing.world,sites,player,command,{home,pose:{region:spot.zone,seed:spot.seed,x:spot.x,z:spot.z}},row.now)
  if(!next)return {status:409}
  const credited=redeem(home,existing.world.receipts[player],next.receipts[player])
  if(!credited)throw Error('Invalid receipt delta')
  record.state={...record.state,home:credited.home};record.revision++
  const newResources={...existing,world:next}
  const saved=await rpc(key,player,{operation:'claim',expected_resource_revision:row.resource_revision,
   expected_profile_revision:row.profile_revision,new_resources:newResources,new_profile_state:pack(slot,data,row.profile_revision+1)})
  if(saved?.conflict===true)continue
  if(saved?.ok!==true)throw Error('Invalid resource commit')
  return response(newResources,record,player,row.now,true)
 }
 return {status:409}
}
