import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {peerBatchAck} from './ack.mjs'
import {piggybackObserver} from './client.mjs'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
const auth=accountCheckpointAuthority({verify:f.verify,rpc:f.checkpointRpc,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),env})
let reads=0
const read=accountPeerSnapshot({verify:f.verify,rpc:(name,args)=>{reads++;return f.peerRpc(name,args)},env})
const batch=peerBatchAck({movement:auth.handle,peers:read,verify:f.verify})
const live=[]
async function login(i,worldId){
 const {login,password}=f.credentials[i],r=await f.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);const ticket=r.data,h='Bearer '+ticket.token;live.push(h)
 assert.equal((await f.load(f.verify(h))).status,200)
 assert.equal((await auth.handle(h,{op:'start'})).status,200)
 return {ticket,h}
}
try{
 const a=await login(0,'dkrc'),b=await login(1,'dkrc'),foreign=await login(7,'healing')
 const renew=await f.adapter.session({op:'account-renew'},a.h)
 const lease={...renew.data,capacity:5}
 let now=Date.now()
 const viewer=piggybackObserver({ticket:a.ticket,lease:()=>lease,clock:()=>now})
 const c={op:'batch',sequence:1,steps:[[127,0]]}
 await new Promise(r=>setTimeout(r,300));now=Date.now()
 const id=viewer.begin('batch',c.sequence),writes=f.stats.writes,baseline=reads
 const ack=await batch(a.h,c);now=Date.now()
 assert.equal(ack.status,200);assert.equal(ack.observation.peers.length,1)
 assert.equal(ack.observation.peers[0].role,b.ticket.role)
 assert.equal(f.stats.writes,writes+1);assert.equal(reads,baseline+1)
 assert.equal(viewer.settle(id,ack),true);assert.equal(viewer.shouldRead(),false)
 const expiry=viewer.current().until
 assert.equal(viewer.settle(id,ack),false)
 const replay=await batch(a.h,c);assert.equal(replay.data.replayed,true);assert.equal(replay.observation,undefined)
 assert.equal(f.stats.writes,writes+1);assert.equal(reads,baseline+1)
 assert.equal(viewer.settle(viewer.begin('batch',1),replay),false)
 assert.equal(viewer.current().until,expiry)
 now=expiry
 assert.equal(viewer.current(),null);assert.equal(viewer.display().kind,'stale')
 assert.ok(viewer.display().visual.every(v=>!('action' in v)&&!('generation' in v)))
 assert.equal(viewer.shouldRead(true),false);assert.equal(viewer.shouldRead(),true)
 const old=viewer.begin('read'),newer=viewer.begin('read')
 const r=await read(a.h,{op:'account-peers'});assert.equal(r.status,200)
 assert.equal(viewer.settle(old,r),false)
 assert.equal(viewer.settle(newer,await read(foreign.h,{op:'account-peers'})),false)
 assert.equal(viewer.current(),null)
 assert.equal((await batch('forged',c)).status,401)
 await f.expirePeer(1,'lease')
 assert.equal((await read(a.h,{op:'account-peers'})).data.peers.length,0)
 now=lease.until;assert.equal(viewer.display().kind,'unavailable')
 assert.equal(viewer.shouldRead(),false)
 console.log('PASS actual PGlite/password/lease: one new batch write + read RPC, no extra client request, replay no new read, out-of-order and foreign denied, exact expiry/stale only, release fence')
}finally{for(const h of live)await f.adapter.session({op:'account-release'},h).catch(()=>{});await f.close()}
