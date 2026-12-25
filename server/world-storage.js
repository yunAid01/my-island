// Separate signed-world RPC transport; never falls back to the legacy rows.
import {isPilotWorld,validWorldSeat} from './world-membership.js'
const origin='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
function identity(key,member){
 if(typeof key!=='string'||!/^[0-9a-f]{64}$/.test(key)||!member||!isPilotWorld(member.world)||!validWorldSeat(member.world,member.role)||
  typeof member.session!=='string'||!/^[0-9a-f-]{36}$/.test(member.session))throw Error('Invalid world identity')
 return {access_key:key,world_id:member.world,player:member.role,session_id:member.session}
}
async function rpc(name,body,request){
 const response=await request(origin+name,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!response.ok)throw Error('World storage unavailable')
 return response.json()
}
export async function worldLease(key,member,operation,request=fetch){
 if(!['claim','renew','release'].includes(operation))throw Error('Invalid lease operation')
 const reply=await rpc('island_world_lease_v1',{...identity(key,member),operation},request)
 if(typeof reply?.ok!=='boolean')throw Error('Invalid lease response')
 return reply.ok
}
export async function worldRow(key,member,slot,expected_revision=null,new_state=null,request=fetch){
 if(slot!==0&&slot!==1)throw Error('Invalid world row')
 const reply=await rpc('island_world_profile_v1',{...identity(key,member),slot,expected_revision,new_state},request)
 if(reply?.conflict===true){
  if(expected_revision===null)throw Error('Unexpected read conflict')
  return reply
 }
 if(!Number.isSafeInteger(reply?.revision)||reply.revision<0||
  (expected_revision===null?!Object.hasOwn(reply,'state'):reply.revision!==expected_revision+1))
  throw Error('Invalid world revision')
 return reply
}