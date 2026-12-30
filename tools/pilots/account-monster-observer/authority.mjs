import {randomBytes} from 'node:crypto'
import {accountHuntPilot} from '../../../server/account-hunt/adapter.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {monsterCatalog,locatedMonster} from '../../../server/shared-monster-catalog.mjs'
import {ground} from '../../../src/world/travel/journey.ts'
import {fieldFooting} from '../../../src/world/monsters/field-monsters.ts'
import {reachField} from '../account-movement/walk-five.mjs'
// Synthetic wall clock only (not accessible from browser). Every foot still
// goes through the durable checkpoint reducer and movement_action CAS.
export function monsterObserverAuthority(fixture){
 let now=Date.now()
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HUNT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1'}
 const verify=fixture.verify,rpc=fixture.checkpointRpc,validateProfile=(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role))
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const movement=accountCheckpointAuthority({verify,rpc,validateProfile,clock,env})
 const base=accountHuntPilot({verify,rpc,position:movement.position,validateProfile,secret:randomBytes(32).toString('hex'),clock,env})
 const target=monsterCatalog('lava',0).find(m=>m.variant===0&&m.hp>=10)
 // No public raw ledger or contributor data. Existing own pending reward
 // response remains private to the caller. Same read RPC, no extra DB query.
 async function hunt(header,command){
  const r=await base(header,command)
  if(r.status!==200||command.op==='redeem')return r
  const m=verify(header,clock()),at=clock(),s=r.data.monsters.find(x=>x.slot===target.slot&&x.region===target.region)
  const foot=locatedMonster(target.region,0,target.slot,at)
  if(!m||!s||!foot)return {status:503,data:{error:'invalid-view'}}
  const y=fieldFooting((x,z)=>ground(target.region,0,x,z),foot.x,foot.z,foot.radius)??ground(target.region,0,foot.x,foot.z)
  if(!Number.isFinite(y))return {status:503,data:{error:'ground'}}
  return {...r,data:{...r.data,observed:{worldId:m.worldId,role:m.role,generation:m.generation,revision:r.data.worldRevision,
   region:target.region,seed:0,slot:target.slot,monsterGeneration:s.generation,hp:s.hp,maxHp:s.maxHp,deadUntil:s.deadUntil,
   at,x:foot.x,y,z:foot.z}}}
 }
 async function guide(tokens){
  const actors=tokens.map(token=>{
   const auth='Bearer '+token,m=verify(auth,clock())
   if(!m)throw Error('Invalid local fixture actor')
   return {...m,auth}
  })
  for(const a of actors){const r=await movement.handle(a.auth,{op:'start'});if(r.status!==200)throw Error('Checkpoint start unavailable')}
  await reachField({actors,move:movement.handle,header:a=>a.auth,tick,target,stepMs:1000})
 }
 return {hunt,move:movement.handle,guide,tick,target}
}
