import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {accountMovementAuthority} from '../../../server/account-movement/authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {plotCenters} from '../../../src/world/farming/fields.ts'
import {guideFive} from '../account-movement/walk-five.mjs'
export function browserFarmAuthority(fixture){
 let now=Date.now()
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_FARM_PILOT:'1',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1'}
 const verify=fixture.verify,rpc=fixture.rpc,validateProfile=(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const movement=accountMovementAuthority({verify,rpc,validateProfile,clock,env})
 const farm=accountFarmPilot({verify,rpc,position:movement.farmPosition,clock,env})
 const [x,z]=plotCenters[0]
 async function guide(tokens){
  const actors=tokens.map(token=>{const auth='Bearer '+token,m=verify(auth,clock());if(!m)throw Error('Invalid local fixture actor');return {...m,auth}})
  await guideFive({actors,move:movement.handle,header:a=>a.auth,tick,region:'home',goals:actors.map((_,i)=>({x:x+(i===0?0:1.34),z:z+(i===0?1.34:0)}))})
 }
 return {farm,move:movement.handle,guide,tick}
}
