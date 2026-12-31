import frozen from './hunt-catalog-v1.json' with {type:'json'}
import {pack,unpack} from './village-rows.js'
const safe=n=>Number.isSafeInteger(n)&&n>=0
const fields=(v,...keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const byName=list=>new Map(list.map(m=>[m.region+'/'+m.slot,m]))
const catalog=byName(frozen)
export const huntCatalog=frozen
import {huntPreviewEnabled} from './hunt-flags.js'
export {huntPreviewEnabled}
/** How many quick swings one attack request may carry in the four worlds. */
export const chainMost=5
const route='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_hunt_preview_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
export const huntCommandFor=list=>{const known=byName(list);return b=>
 fields(b,'op')&&['read','redeem'].includes(b.op)||(fields(b,'op','region','slot','generation','sequence')||fields(b,'op','region','slot','generation','sequence','hits')&&safe(b.hits)&&b.hits>0&&b.hits<=chainMost)&&b.op==='attack'&&
  typeof b.region==='string'&&safe(b.slot)&&safe(b.generation)&&safe(b.sequence)&&b.sequence>0&&known.has(b.region+'/'+b.slot)
}
export const huntCommand=huntCommandFor(frozen)
export async function huntRpc(key,player,command,request=fetch){
 const response=await request(route,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
  headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({access_key:key,player,command})})
 if(!response.ok)throw Error('Hunt storage unavailable')
 return response.json()
}
function validRow(r){
 if(!safe(r?.now)||!safe(r?.revision)||!safe(r?.availableAt)||!safe(r?.sequence)||!safe(r?.profile_revision)||!Object.hasOwn(r,'profile_state')||
  !Array.isArray(r.pending)||r.pending.length!==4||!r.pending.every(safe)||!Array.isArray(r.monsters)||r.monsters.length!==catalog.size)return false
 const seen=new Set()
 return r.monsters.every(m=>{
  const id=m.region+'/'+m.slot,max=catalog.get(id)?.hp
  if(!max||seen.has(id)||m.maxHp!==max||!safe(m.hp)||m.hp>max||!safe(m.generation)||!safe(m.deadUntil))return false
  seen.add(id);return (m.hp===0)===(m.deadUntil>0)
 })
}
function gearAndReach(profile,m){
 // PREVIEW ONLY: persisted spot is client-authored, not proof of movement.
 // Entire patrol envelope deliberately accepts terrain fallback near anchor.
 const p=profile.spot,tool=profile.tool,s=profile.home,r=tool==='spear'?3.04:tool==='sword'?2.34:0
 if(!r||p.zone!==m.region||p.seed!==0||Math.hypot(p.x-m.x,p.z-m.z)>r+m.reach+m.patrol*1.74)return null
 const selected=s.relics?.[tool]
 const relic=selected&&s.relics.owned.includes(selected)
 return {power:1+Number(!!s.gear[1])+Number(!!s.forged?.includes(tool))+Number(!!relic),bonus:!!s.gear[2]}
}
const view=(r,record)=>({now:r.now,revision:r.revision,availableAt:r.availableAt,sequence:r.sequence,monsters:r.monsters,pending:r.pending,profileRevision:record.revision})
const response=(status,data)=>({status,data})
export async function huntTransaction(key,player,command,rpc=huntRpc){
 if(!huntPreviewEnabled())return response(503)
 if(!Number.isInteger(player)||player<0||player>3||!huntCommand(command)||'hits' in command)return response(400)
 const read=async()=>{const r=await rpc(key,player,{op:'read'});if(!validRow(r))throw Error('Invalid hunt snapshot');return r}
 for(let attempt=0;attempt<5;attempt++){
  const row=await read(),slot=player%2,data=unpack(slot,{state:row.profile_state,revision:row.profile_revision})
  const record=player<2?data.owner:data.visitor
  if(command.op==='read')return response(200,view(row,record))
  if(!record.state||!safe(record.revision+1)||!safe(row.profile_revision+1))return response(409)
  if(command.op==='attack'){
   if(row.now<row.availableAt)return response(423,{availableAt:row.availableAt})
   const target=catalog.get(command.region+'/'+command.slot),gear=gearAndReach(record.state,target)
   // Reconnection retry may already have committed while actor moved away.
   if(!gear&&command.sequence!==row.sequence)return response(409,{error:'position'})
   const changed=await rpc(key,player,{...command,expected_profile_revision:row.profile_revision,...(gear??{power:1,bonus:false})})
   if(changed?.conflict===true)continue
   if(changed?.ok!==true)return response(409,{error:changed?.error??'invalid'})
   const latest=await read()
   const saved=unpack(slot,{state:latest.profile_state,revision:latest.profile_revision}),current=player<2?saved.owner:saved.visitor
   return response(200,{...view(latest,current),replayed:changed.replayed===true})
  }
  if(!row.pending.some(Boolean))return response(200,{...view(row,record),home:record.state.home,changed:false})
  const home=structuredClone(record.state.home)
  home.miles+=row.pending[0]
  for(let i=0;i<3;i++)home.gear[i]+=row.pending[i+1]
  if(!safe(home.miles)||!home.gear.every(safe))return response(409,{error:'capacity'})
  record.state={...record.state,home};record.revision++
  const changed=await rpc(key,player,{op:'redeem',expected_profile_revision:row.profile_revision,expected_pending:row.pending,
   new_profile_state:pack(slot,data,row.profile_revision+1)})
  if(changed?.conflict===true)continue
  if(changed?.ok!==true||changed.profile_revision!==row.profile_revision+1)throw Error('Invalid hunt credit commit')
  const latest=await read()
  const saved=unpack(slot,{state:latest.profile_state,revision:latest.profile_revision}),current=player<2?saved.owner:saved.visitor
  return response(200,{...view(latest,current),home:current.state.home,changed:true})
 }
 return response(409)
}
