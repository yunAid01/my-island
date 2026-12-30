import test from 'node:test'
import assert from 'node:assert/strict'
import {accountCheckpointAuthority} from '../server/account-movement/checkpoint-authority.mjs'
import {commandOK,initial,move,validState} from '../server/account-movement/checkpoint-state.mjs'
import {dockSpawn,pass} from '../server/account-movement/ground.mjs'
import {townBlocked,townDoor} from '../src/world/plaza/new-town.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
test('checkpoint coalesces no more than one second of movement, not accumulated idle time',()=>{
 const a={role:4},s=initial(a,1000),c={op:'move',sequence:1,dx:1,dz:0}
 assert.equal(move(s,c,1999),null)
 const next=move(s,c,1000000)
 assert.ok(validState(next,a))
 assert.ok(Math.hypot(next.p.x-s.p.x,next.p.z-s.p.z)<=5.60001)
 for(const bad of [{x:0},{elapsed:1000},{region:'lava'},{time:10}])assert.equal(commandOK({...c,...bad}),false)
})
test('coalesced walking uses existing collision checks on sea and building wall',()=>{
 const a={role:0},s={...initial(a,1000),p:dockSpawn('home',0)}
 let state=s
 for(let i=0;i<25;i++){
  state=move(state,{op:'move',sequence:i+1,dx:1,dz:1},state.at+1000)
  assert.ok(pass(state.p.region,state.p.x,state.p.z))
 }
 assert.ok(Math.abs(state.p.x)<5&&state.p.z<143)
 const door=townDoor('mine')
 state={...s,p:{region:'home',seed:0,...door,y:walkingGround('home',0,door.x,door.z),yaw:0}}
 for(let i=0;i<8;i++){
  state=move(state,{op:'move',sequence:i+1,dx:0,dz:-1},state.at+1000)
  assert.equal(townBlocked(state.p.x,state.p.z),false)
 }
})
test('standalone checkpoint never enables production or unstaged preview',async()=>{
 const c={verify(){throw Error('should not verify')},rpc(){throw Error('should not call')},validateProfile:()=>true}
 for(const env of [{VERCEL_ENV:'production',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1'},{VERCEL_ENV:'preview'}]){
  const a=accountCheckpointAuthority({...c,env});assert.equal((await a.handle('',{op:'start'})).status,404)
 }
})
