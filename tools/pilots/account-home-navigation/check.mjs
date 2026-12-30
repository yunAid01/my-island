import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {batchedMovement} from '../../../src/app/network/account-batched-movement.ts'
import {accountHousePass} from '../../../src/world/accounts/account-home-navigation.ts'
import {worldHousePlan} from '../../../src/world/residents/club/world-roster.ts'
import {worlds} from '../account-admission/catalog.mjs'
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {walk} from '../../../server/account-movement/ground.mjs'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true})
let now=Date.now(),tickets=[]
const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
const cfg={verify:f.verify,rpc:f.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
 env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_HOME_NAVIGATION_PILOT:'1'}}
const authority=()=>accountCheckpointAuthority(cfg),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const plan=worldId=>worldHousePlan({worldId,capacity:worlds[worldId].members.length,members:worlds[worldId].members.map((accountId,role)=>({accountId,role})),activeRoles:[]})
async function login(i,world){
 const {login,password}=f.credentials[i],r=await f.adapter.login({op:'account-login',worldId:world,loginId:login,password},'127.0.0.1')
 assert.equal(r.status,200);tickets.push(r.data.token);assert.equal((await f.load(f.verify('Bearer '+r.data.token,clock()))).status,200)
 return 'Bearer '+r.data.token
}
async function guide(h,worldId,goal){
 const read=()=>authority().handle(h,{op:'read'}),send=c=>authority().handle(h,c)
 const start=await authority().handle(h,{op:'start'});assert.equal(start.status,200)
 assert.equal((await send({op:'move',sequence:1,dx:0,dz:-1,x:goal.x,z:goal.z})).status,400)
 assert.equal((await send({op:'batch',sequence:1,steps:[[0,-127]]})).status,429)
 const client=await batchedMovement({read,send},(p,dx,dz,ms)=>walk(p,dx,dz,ms,worldId))
 let p=client.predicted(),route=bufferedRoute(p,goal,(x,z)=>accountHousePass(worldId,x,z))
 assert.ok(route.length)
 for(let i=0;i<700;i++){
  while(route.length&&distance(p,route[0])<.08)route.shift()
  if(!route.length){
   if(client.queued())assert.equal((await client.flush()).kind,'confirmed')
   const confirmed=client.authority();assert(confirmed&&distance(confirmed,goal)<.12)
   assert.equal((await read()).data.checkpointRevision,confirmed.checkpointRevision)
   const a=f.verify(h,clock()),proof=await authority().position(a,clock());assert(proof&&distance(proof,goal)<.12)
   return confirmed
  }
  const q=route[0],d=Math.max(1.4,distance(p,q));tick(250)
  const result=client.sample((q.x-p.x)/d,(q.z-p.z)/d)
  assert.ok(['predicted','flush'].includes(result.kind))
  if(result.kind==='flush')assert.equal((await client.flush()).kind,'confirmed')
  const next=client.predicted();assert(distance(p,next)<=1.40001)
  if(distance(p,next)<.0001){route=bufferedRoute(next,goal,(x,z)=>accountHousePass(worldId,x,z));assert.ok(route.length)}
  p=next
 }
 throw Error('Route failed')
}
try{
 const a=await login(2,'dkrc'),b=await login(7,'healing')
 const tae=plan('dkrc').find(p=>p.ownerAccountId==='taeyoung'),kyung=plan('healing').find(p=>p.ownerAccountId==='kyungmin')
 assert.equal(tae.lot,4);assert.equal(kyung.lot,2)
 const beforeA=await f.rpc('read',{p_nonce:f.verify(a).nonce}),beforeB=await f.rpc('read',{p_nonce:f.verify(b).nonce})
 const p=await guide(a,'dkrc',tae.home.door),q=await guide(b,'healing',kyung.home.door)
 // Try to walk north into the fifth house, no client coordinate authority.
 tick(3000);const blocked=await authority().handle(a,{op:'batch',sequence:p.nextSequence,steps:Array(12).fill([0,-127])})
 assert.equal(blocked.status,200);assert(blocked.data.z>tae.home.z+4.04)
 assert.equal((await authority().handle(b,{op:'read'})).data.checkpointRevision,q.checkpointRevision)
 for(const [h,before] of [[a,beforeA],[b,beforeB]]){
  const after=await f.rpc('read',{p_nonce:f.verify(h).nonce})
  assert.deepEqual(after.assets,before.assets);assert.deepEqual(after.estate,before.estate);assert.deepEqual(after.world,before.world)
 }
 console.log('PASS actual PostgreSQL checkpoint CAS: DKRC fifth Tae-young door and Healing northwest Kyungmin door, collision/forgery/clock/other-world isolation, unchanged assets/estates/world.')
}finally{for(const token of tickets)await f.adapter.session({op:'account-release'},'Bearer '+token);await f.close()}
