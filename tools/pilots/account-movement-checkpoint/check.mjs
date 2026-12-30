import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {plazaSpawn,dockSpawn,pass} from '../../../server/account-movement/ground.mjs'
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {plotCenters} from '../../../src/world/farming/fields.ts'
const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true})
let now=Date.now(),a,other,header
const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
const config={verify:fixture.verify,rpc:fixture.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
 env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1'}}
const authority=()=>accountCheckpointAuthority(config)
const auth=t=>'Bearer '+t
const login=async(i,w)=>{
 const c=fixture.credentials[i],r=await fixture.adapter.login({op:'account-login',worldId:w,loginId:c.login,password:c.password},'127.0.0.1')
 assert.equal(r.status,200);assert.equal((await fixture.load(fixture.verify(auth(r.data.token),clock()))).status,200);return r.data
}
const release=t=>fixture.adapter.session({op:'account-release'},auth(t))
const row=t=>fixture.rpc('read',{p_nonce:fixture.verify(auth(t)).nonce})
const move=(p,dx,dz)=>({op:'move',sequence:p.nextSequence,dx,dz})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const start=h=>authority().handle(h,{op:'start'})
const read=h=>authority().handle(h,{op:'read'})
async function guide(h,region,goal){
 let p=(await read(h)).data,route=bufferedRoute(p,goal,(x,z)=>pass(region,x,z))
 assert.ok(route.length>0)
 for(let i=0;i<300;i++){
  while(route.length&&distance(p,route[0])<.12)route.shift()
  if(!route.length)return p
  const target=route[0],d=Math.max(5.6,distance(p,target))
  // Each batch may cover at most one second, checked in 250ms collision
  // substeps. Every request constructs a fresh instance, no sticky state.
  tick(1000)
  const r=await authority().handle(h,move(p,(target.x-p.x)/d,(target.z-p.z)/d))
  assert.equal(r.status,200,JSON.stringify(r));assert.ok(distance(p,r.data)<=5.60001)
  if(distance(p,r.data)<.001){route=bufferedRoute(r.data,goal,(x,z)=>pass(region,x,z));assert.ok(route.length)}
  p=r.data
 }
 throw Error('Bounded route failed')
}
try{
 a=await login(4,'dkrc');header=auth(a.token);const actor=fixture.verify(header,clock())
 other=await login(7,'healing');const foreign=auth(other.token)
 assert.equal((await authority().handle(header,{op:'read'})).status,409)
 const begin=await start(header);assert.equal(begin.status,200);assert.equal(begin.data.checkpointRevision,1)
 assert.deepEqual(begin.data.x,plazaSpawn(4).x)
 assert.equal((await start(header)).data.checkpointRevision,1)
 assert.equal((await start(foreign)).status,200)
 assert.equal((await authority().handle(header,{op:'move',sequence:1,dx:1,dz:0,x:999})).status,400)
 assert.equal((await authority().handle(header,{op:'move',sequence:1,dx:1,dz:0,elapsed:50000})).status,400)
 assert.equal((await authority().handle(header,move(begin.data,0,1))).status,429)
 tick(1000)
 const c1=move(begin.data,1,0),c2=move(begin.data,0,1)
 const race=await Promise.all([authority().handle(header,c1),authority().handle(header,c2)])
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409])
 const winner=race[0].status===200?c1:c2,confirmed=(await read(header)).data
 assert.equal(confirmed.nextSequence,2);assert.equal(confirmed.checkpointRevision,2)
 assert.ok(distance(begin.data,confirmed)<=5.60001)
 const replay=await authority().handle(header,winner)
 assert.equal(replay.data.replayed,true);assert.equal(replay.data.checkpointRevision,2)
 // Latest spatial proof becomes invalid when another instance moves.
 const stale=await authority().position(actor,clock());assert.ok(stale)
 tick(1000)
 const next=await authority().handle(header,move(confirmed,0,0));assert.equal(next.status,200)
 const before=await row(a.token),world=structuredClone(before.world.state);world.syntheticAction=true
 const actionArgs={p_nonce:actor.nonce,p_expected:stale.checkpointRevision,p_operation:randomUUID(),
 p_asset_rev:null,p_assets:null,p_world_rev:before.world.revision,p_world:world}
 assert.deepEqual(await fixture.checkpointRpc('movement_action',actionArgs),{conflict:true})
 assert.deepEqual((await row(a.token)).world,before.world)
 assert.equal((await authority().position(actor,clock())).checkpointRevision,next.data.checkpointRevision)
 const [fx,fz]=plotCenters[0]
 assert.ok(distance(next.data,{x:fx,z:fz})>1.34)
 // Physically reach the dock, then one crossing may deduct existing fare.
 const dock=await guide(header,'home',dockSpawn('home',4))
 const beforeFare=await row(a.token);assert.deepEqual(beforeFare.assets,before.assets)
 const board={op:'board',sequence:dock.nextSequence,to:'lava'}
 const boards=await Promise.all([authority().handle(header,board),authority().handle(header,board)])
 assert.ok(boards.every(r=>r.status===200));assert.equal(boards.filter(r=>r.data.replayed).length,1)
 assert.equal((await row(a.token)).assets.state.home.miles,beforeFare.assets.state.home.miles-20)
 assert.deepEqual((await row(a.token)).estate,beforeFare.estate)
 assert.equal((await read(header)).data.mode,'travel')
 assert.equal(await authority().position(actor,clock()),null)
 tick(20000)
 const landing=(await read(header)).data;assert.equal(landing.region,'lava')
 assert.ok(distance(landing,dockSpawn('lava',4))<.001)
 // A retry after restart still cannot double charge a completed crossing.
 assert.equal((await authority().handle(header,board)).data.replayed,true)
 assert.equal((await row(a.token)).assets.state.home.miles,beforeFare.assets.state.home.miles-20)
 // Fresh checkpoint still cannot mint proximity after 4s idle.
 tick(5000);assert.equal(await authority().position(actor,clock()),null)
 assert.equal((await read(foreign)).data.region,'home')
 assert.equal((await read(foreign)).data.checkpointRevision,1)
 assert.equal((await release(a.token)).status,200)
 assert.equal((await authority().handle(header,{op:'read'})).status,403)
 const rejoined=await login(4,'dkrc');a=rejoined;header=auth(a.token)
 const newStart=await start(header);assert.equal(newStart.data.checkpointRevision,1)
 assert.equal(newStart.data.region,'home');assert.equal(newStart.data.nextSequence,1)
 assert.equal((await row(a.token)).assets.state.home.miles,beforeFare.assets.state.home.miles-20)
 console.log('PASS independent stateless instances: lease-bound CAS, divergent replay denial, stale action fence, route/one fare, restart and foreign-world isolation')
 console.log('Local checkpoint JSON bytes/calls/writes/boarding receipts',JSON.stringify(fixture.stats))
}finally{
 if(a)await release(a.token).catch(()=>{})
 if(other)await release(other.token).catch(()=>{})
 await fixture.close()
}
