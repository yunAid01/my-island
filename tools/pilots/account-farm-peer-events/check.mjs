import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {accountFarmPeerSnapshot} from '../../../server/account-farm/peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {plotCenters} from '../../../src/world/farming/fields.ts'
import {walkTo} from './walk.mjs'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true,peerPilot:true,farmPeerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_FARM_EVENTS_PILOT:'1',ISLAND_ACCOUNT_FARM_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const move=(h,c)=>accountCheckpointAuthority(cfg).handle(h,c)
const farm=accountFarmPilot({...cfg,position:(a,t)=>accountCheckpointAuthority(cfg).position(a,t)})
const peers=accountFarmPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env}),live=new Set()
async function login(i,worldId){
 const {login,password}=f.credentials[i],r=await f.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);const h='Bearer '+r.data.token;live.add(h);const m=f.verify(h);assert.equal((await f.load(m)).status,200)
 const start=await move(h,{op:'start'});assert.equal(start.status,200);return {h,m,start:start.data}
}
const read=async p=>{const r=await peers(p.h,{op:'account-peers'});assert.equal(r.status,200);return r.data}
const row=p=>f.rpc('read',{p_nonce:p.m.nonce})
const release=async p=>{await f.adapter.session({op:'account-release'},p.h);live.delete(p.h)}
try{
 const actor=await login(1,'dkrc'),observer=await login(4,'dkrc'),foreign=await login(7,'healing')
 assert.deepEqual((await read(observer)).farmEvents,[])
 const [x,z]=plotCenters[0],foot=await walkTo(c=>move(actor.h,c),{x,z:z+1.34},actor.start)
 const command={op:'dig',index:0,revision:0},before=await row(actor)
 assert.equal((await farm(actor.h,command)).status,200)
 let after=await row(actor);const snapshot=await read(observer)
 assert.equal(snapshot.farmEvents.length,1);assert.equal(snapshot.farmField.revision,1);assert.equal(snapshot.farmField.plots[0].dug,true)
 const event=snapshot.farmEvents[0]
 assert.deepEqual({...event,ageMs:0},{role:1,generation:actor.m.generation,revision:1,serial:foot.checkpointRevision,action:'dig',crop:null,ageMs:0})
 assert.ok(!JSON.stringify(snapshot).includes(actor.m.accountId)&&!JSON.stringify(snapshot).includes(actor.m.nonce)&&!JSON.stringify(snapshot).includes('stock'))
 assert.deepEqual((await read(foreign)).farmEvents,[])
 const replay=await farm(actor.h,command);assert.equal(replay.data.replayed,true)
 assert.equal((await farm(observer.h,command)).status,409)
 assert.equal((await read(observer)).farmEvents.length,1)
 assert.deepEqual(await row(actor),after);assert.deepEqual(after.estate,before.estate)
 assert.equal(after.world.state.fixedFarmV1.revision,1)
 const plant={op:'plant',index:0,revision:1,crop:0}
 assert.equal((await farm(actor.h,plant)).status,200)
 const planted=await row(actor);assert.equal(planted.assets.state.home.seeds[0],before.assets.state.home.seeds[0]-1)
 const update=await read(observer);assert.equal(update.farmField.plots[0].crop,0);assert.equal(update.farmField.revision,2)
 assert.equal(update.farmEvents[0].action,'plant');assert.equal(update.farmEvents[0].revision,2)
 assert.equal((await farm(actor.h,plant)).data.replayed,true);assert.deepEqual(await row(actor),planted)
 after=planted
 const writes=f.stats.writes
 await new Promise(r=>setTimeout(r,1020))
 assert.equal((await move(actor.h,{op:'move',sequence:foot.nextSequence,dx:0,dz:1})).status,200)
 assert.deepEqual((await read(observer)).farmEvents,[])
 assert.equal(f.stats.writes,writes+1)
 await release(actor)
 const again=await login(1,'dkrc')
 assert.ok(again.m.generation>actor.m.generation);assert.deepEqual((await read(observer)).farmEvents,[])
 assert.deepEqual((await row(again)).world,after.world)
 console.log('PASS actual PGlite same-world farm action, exact checkpoint generation, no replay/foreign/loser/new lease, zero action projection writes')
}finally{for(const h of live)await f.adapter.session({op:'account-release'},h).catch(()=>{});await f.close()}
