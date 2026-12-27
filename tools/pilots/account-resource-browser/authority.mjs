import frozen from '../../../server/resource-catalog-v1.json' with {type:'json'}
import {accountResourcePilot} from '../../../server/account-resource/adapter.mjs'
import {accountMovementAuthority} from '../../../server/account-movement/authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {reachField} from '../account-movement/walk-five.mjs'
export function browserResourceAuthority(fixture){
 let now=Date.now()
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_RESOURCE_PILOT:'1',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1'}
 const verify=fixture.verify,rpc=fixture.rpc,validateProfile=(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const movement=accountMovementAuthority({verify,rpc,validateProfile,clock,env})
 const resource=accountResourcePilot({verify,rpc,position:movement.position,clock,env})
 const target=frozen.sites.find(s=>s.id==='lava:0:tree:0')
 async function guide(tokens){
  const actors=tokens.map(token=>{const auth='Bearer '+token,m=verify(auth,clock());if(!m)throw Error('Invalid local fixture actor');return {...m,auth}})
  // Stand near trunk, not in its collision footprint.
  await reachField({actors,move:movement.handle,header:a=>a.auth,tick,target:{...target,x:target.x+1.8}})
 }
 return {resource,move:movement.handle,guide,tick,target}
}
