import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {issueAccountPreview,verifyAccountPreview} from '../server/account-preview-token.js'
import {initialAccountProfile,splitAccountProfile,joinAccountProfile,accountWireSlot} from '../server/account-profile-fields.js'
import {accountHuntPilot} from '../server/account-hunt/adapter.mjs'
import {accountMovementAuthority} from '../server/account-movement/authority.mjs'
import {plazaSpawn,dockSpawn,pass,walk,regions} from '../server/account-movement/ground.mjs'
import {monsterCatalog} from '../server/shared-monster-catalog.mjs'
import {townDoor,townBlocked} from '../src/world/plaza/new-town.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {reachField} from '../tools/pilots/account-movement/walk-five.mjs'
const valid=(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))
const target=monsterCatalog('lava',0).find(m=>m.hp>=10),read={op:'read',region:target.region,seed:0}
const attack=sequence=>({op:'attack',region:target.region,seed:0,slot:target.slot,generation:0,sequence})
function fixture(){
 let now=Date.now(),writes=0,reads=0,cas=0
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_HUNT_PILOT:'1'}
 const cfg={mode:'preview',origin:'https://abcdefghijklmnopqrst.supabase.co',signingKey:randomBytes(32).toString('hex')}
 const actors=Array.from({length:5},(_,role)=>({accountId:randomUUID(),worldId:'dkrc',role,nonce:randomUUID(),generation:1,expires:now+900000}))
 const other={accountId:randomUUID(),worldId:'healing',role:2,nonce:randomUUID(),generation:1,expires:now+900000}
 const state={world:{dkrc:{revision:0,state:{farm:{marker:1}}},healing:{revision:0,state:{}}},assets:{},estate:{}}
 const leases=new Map([...actors,other].map(a=>[a.nonce,a]))
 for(const a of [...actors,other]){
  const slot=accountWireSlot(a.role),p=initialAccountProfile(slot);p.tool='sword'
  const {assets,estate}=splitAccountProfile(p,slot)
  state.assets[a.accountId]={revision:0,state:assets};state.estate[a.accountId+'/'+a.worldId]={revision:0,state:estate}
 }
 const rpc=async(name,b)=>{
  const a=leases.get(b.p_nonce)
  if(!a)throw Object.assign(Error('denied'),{kind:'denied'})
  const rows=()=>({world:state.world[a.worldId],assets:state.assets[a.accountId],estate:state.estate[a.accountId+'/'+a.worldId],identity:a})
  if(name==='read'){reads++;return structuredClone(rows())}
  await Promise.resolve()
  const r=rows()
  if(r.assets.revision!==b.p_asset_rev||r.world.revision!==b.p_world_rev){cas++;return {conflict:true}}
  assert.equal(b.p_estate,null);assert.equal(b.p_estate_rev,null)
  assert.ok(valid(b.p_assets,r.estate.state,a.role))
  state.assets[a.accountId]={revision:r.assets.revision+1,state:structuredClone(b.p_assets)}
  state.world[a.worldId]={revision:r.world.revision+1,state:structuredClone(b.p_world)}
  writes++;return {assetsRevision:r.assets.revision+1,worldRevision:r.world.revision+1,estateRevision:r.estate.revision,replayed:false}
 }
 const verify=(h,t)=>verifyAccountPreview(h,cfg,t),header=a=>'Bearer '+issueAccountPreview(cfg,a,now)
 const factory=()=>accountMovementAuthority({verify,rpc,validateProfile:valid,clock:()=>now,env})
 const authority=factory(),hunt=accountHuntPilot({verify,rpc,position:authority.position,validateProfile:valid,secret:randomBytes(32).toString('hex'),clock:()=>now,env})
 return {actors,other,state,leases,env,header,authority,hunt,factory,move:authority.handle,tick:n=>now+=n,clock:()=>now,stats:()=>({writes,reads,cas})}
}
test('5 signed accounts start at canonical spawn, pay 5 fares only, walk real field ground and share authoritative monster death/credits',async()=>{
 const f=fixture(),originalEstates=structuredClone(f.state.estate),seq=[0,0,0,0,0]
 for(const a of f.actors)assert.equal((await f.hunt(f.header(a),attack(1))).data.error,'position')
 await reachField({actors:f.actors,move:f.move,header:f.header,tick:f.tick,target})
 assert.equal(f.stats().writes,5,'only crossing receipts, zero frame writes')
 assert.ok(f.actors.every(a=>f.state.assets[a.accountId].state.home.miles===110))
 assert.ok(f.actors.every(a=>f.authority.position(a,f.clock())!==null))
 f.tick(4001);assert.equal(f.authority.position(f.actors[0],f.clock()),null)
 assert.equal((await f.hunt(f.header(f.actors[0]),attack(1))).data.error,'position')
 let hp=target.hp
 while(hp>0){
  const now=await Promise.all(f.actors.map(a=>f.move(f.header(a),{op:'read'})))
  f.tick(250)
  const idle=await Promise.all(f.actors.map((a,i)=>f.move(f.header(a),{op:'move',sequence:now[i].data.nextSequence,dx:0,dz:0})))
  assert.ok(idle.every(r=>r.status===200))
  const roles=seq.map((_,i)=>i).slice(0,Math.min(5,hp))
  const hits=await Promise.all(roles.map(i=>f.hunt(f.header(f.actors[i]),attack(++seq[i]))))
  assert.ok(hits.every(r=>r.status===200),JSON.stringify(hits));hp-=roles.length
  const views=await Promise.all(f.actors.map(a=>f.hunt(f.header(a),read)))
  assert.ok(views.every(r=>r.data.monsters.find(m=>m.slot===target.slot).hp===hp))
  f.tick(800)
 }
 const receipts=await Promise.all(f.actors.map(a=>f.hunt(f.header(a),read)))
 assert.ok(receipts.every(r=>r.data.pending.kills===1))
 const claims=await Promise.all(f.actors.map((a,i)=>f.hunt(f.header(a),{op:'redeem',sequence:++seq[i]})))
 assert.ok(claims.every((r,i)=>r.status===200&&r.data.home.miles===110+receipts[i].data.pending.miles))
 assert.deepEqual(f.state.estate,originalEstates);assert.deepEqual(f.state.world.dkrc.state.farm,{marker:1})
 assert.equal((await f.hunt(f.header(f.other),read)).data.monsters.find(m=>m.slot===target.slot).hp,target.hp)
 const before=structuredClone(f.state)
 assert.ok((await Promise.all(f.actors.map((a,i)=>f.hunt(f.header(a),{op:'redeem',sequence:seq[i]})))).every(r=>r.data.replayed))
 assert.deepEqual(f.state,before);assert.ok(f.stats().cas>0)
 const restarted=f.factory(),sp=(await restarted.handle(f.header(f.actors[0]),{op:'read'})).data,dock=dockSpawn('lava',0)
 assert.deepEqual([sp.x,sp.z],[dock.x,dock.z]);assert.deepEqual(f.state,before,'safe dock recovery without another fare')
 console.log('five-player authority stats',f.stats())
})
test('movement command rejects coordinates, time, forged lease, stale sequence, impossible direction, wrong island and excessive rate',async()=>{
 const f=fixture(),a=f.actors[0],header=f.header(a),start=await f.move(header,{op:'read'})
 assert.deepEqual({x:start.data.x,z:start.data.z}, {x:plazaSpawn(0).x,z:plazaSpawn(0).z})
 assert.equal((await f.move(header,{op:'board',sequence:1,to:'lava'})).data.error,'dock')
 for(const body of [
  {op:'move',sequence:1,dx:0,dz:1,dt:1000},{op:'move',sequence:1,dx:0,dz:1,x:999},
  {op:'move',sequence:1,dx:5,dz:1},{op:'move',sequence:1,dx:0,dz:1,region:'lava'}
 ])assert.equal((await f.move(header,body)).status,400)
 assert.equal((await f.move(header,{op:'move',sequence:2,dx:0,dz:1})).data.error,'sequence')
 assert.equal((await f.move(header,{op:'move',sequence:1,dx:0,dz:1})).status,429)
 f.tick(100000)
 const step=await f.move(f.header(a),{op:'move',sequence:1,dx:0,dz:1})
 assert.ok(Math.hypot(step.data.x-start.data.x,step.data.z-start.data.z)<=1.400001)
 const again=await f.move(f.header(a),{op:'move',sequence:1,dx:0,dz:1})
 assert.equal(again.data.replayed,true);assert.equal(again.data.z,step.data.z)
 assert.equal((await f.move(f.header(a),{op:'move',sequence:1,dx:0,dz:-1})).data.error,'sequence')
 assert.equal((await f.move(f.header({...a,worldId:'boksul'}),{op:'read'})).status,403)
 f.leases.delete(a.nonce);f.tick(2001);assert.equal((await f.move(f.header(a),{op:'read'})).status,403)
 assert.equal((await f.hunt(f.header(a),attack(1))).status,403)
 f.env.VERCEL_ENV='production';assert.equal((await f.move(f.header(f.actors[1]),{op:'read'})).status,404)
 assert.equal(f.stats().writes,0)
})
test('canonical walking cannot cross solid buildings or water in a 250ms packet, even with diagonal input',()=>{
 let p=dockSpawn('home',0)
 for(let i=0;i<100;i++){
  p=walk(p,1,1,250)
  assert.ok(pass(p.region,p.x,p.z))
 }
 assert.ok(Math.abs(p.x)<5&&p.z<143,'did not cross the dock into sea')
 const door=townDoor('mine');p={region:'home',seed:0,...door,y:walkingGround('home',0,door.x,door.z),yaw:0}
 for(let i=0;i<30;i++){p=walk(p,0,-1,250);assert.equal(townBlocked(p.x,p.z),false)}
 assert.throws(()=>walk(plazaSpawn(0),1,1,500))
 for(const r of regions)for(let i=0;i<5;i++)assert.ok(pass(r,dockSpawn(r,i).x,dockSpawn(r,i).z))
})
