// Synthetic browser fixture clock only. Real movement, fare, hunt and CAS
// services are reused; no client-controlled time or teleport endpoint.
import {randomBytes} from 'node:crypto'
import {accountHuntPilot} from '../../../server/account-hunt/adapter.mjs'
import {accountMovementAuthority} from '../../../server/account-movement/authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {monsterCatalog} from '../../../server/shared-monster-catalog.mjs'
import {reachField} from '../account-movement/walk-five.mjs'
export function browserHuntAuthority(fixture){
 let now=Date.now()
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HUNT_PILOT:'1',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1'}
 const verify=fixture.verify,rpc=fixture.rpc,validateProfile=(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role))
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const movement=accountMovementAuthority({verify,rpc,validateProfile,clock,env})
 const hunt=accountHuntPilot({verify,rpc,position:movement.position,validateProfile,secret:randomBytes(32).toString('hex'),clock,env})
 const target=monsterCatalog('lava',0).find(m=>m.hp>=10)
 async function guide(tokens){
  const actors=tokens.map(token=>{
   const auth='Bearer '+token,m=verify(auth,clock())
   if(!m)throw Error('Invalid local fixture actor')
   return {...m,auth}
  })
  await reachField({actors,move:movement.handle,header:a=>a.auth,tick,target})
 }
 return {hunt,move:movement.handle,guide,tick,target}
}
