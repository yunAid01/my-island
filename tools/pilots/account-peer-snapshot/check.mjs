import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
const auth=accountCheckpointAuthority({verify:f.verify,rpc:f.checkpointRpc,validateProfile:(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role)),env})
const reader=accountPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env}),live=new Set()
async function login(i,worldId){
 const {login,password}=f.credentials[i],r=await f.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);const h='Bearer '+r.data.token;live.add(h)
 const m=f.verify(h);assert.equal((await f.load(m)).status,200);return {h,m}
}
const read=async p=>{const r=await reader(p.h,{op:'account-peers'});assert.equal(r.status,200);return r.data}
const start=async p=>{const r=await auth.handle(p.h,{op:'start'});assert.equal(r.status,200);return r.data}
const release=async p=>{await f.adapter.session({op:'account-release'},p.h);live.delete(p.h)}
try{
 const players=[]
 for(let i=0;i<5;i++)players.push(await login(i,'dkrc'))
 const foreign=await login(7,'healing'),self=players[0]
 assert.deepEqual((await read(self)).peers,[],'does not invent positions for admitted but not checkpointed peers')
 const feet=await Promise.all([...players,foreign].map(start))
 const all=await read(self);assert.deepEqual(all.peers.map(p=>p.role),[1,2,3,4])
 assert.equal(all.until>Date.now(),true)
 for(const [i,p] of all.peers.entries()){
  assert.equal(p.serial,1);assert.equal(p.generation,players[i+1].m.generation)
  assert.deepEqual([p.body.x,p.body.y,p.body.z,p.body.yaw],[feet[i+1].x,feet[i+1].y,feet[i+1].z,feet[i+1].yaw])
  assert.deepEqual(Object.keys(p.body).sort(),['action','age','seed','wave','x','y','yaw','z','zone'])
 }
 assert.deepEqual((await read(foreign)).peers,[])
 assert.ok(!JSON.stringify(all).includes(self.m.accountId)&&!JSON.stringify(all).includes(players[4].m.nonce))
 assert.equal((await reader(self.h,{op:'account-peers',worldId:'healing'})).status,400)
 assert.equal((await reader('forged',{op:'account-peers'})).status,401)
 const disabled=accountPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env:{...env,ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'0'}})
 assert.equal((await disabled(self.h,{op:'account-peers'})).status,404)
 await new Promise(r=>setTimeout(r,1050))
 const moved=await auth.handle(players[4].h,{op:'move',sequence:feet[4].nextSequence,dx:0,dz:1})
 assert.equal(moved.status,200)
 const fifth=(await read(self)).peers.find(p=>p.role===4)
 assert.equal(fifth.serial,2);assert.deepEqual([fifth.body.x,fifth.body.z],[moved.data.x,moved.data.z])
 const writes=f.stats.writes
 await new Promise(r=>setTimeout(r,4200))
 const renew=await f.adapter.session({op:'account-renew'},players[4].h);assert.equal(renew.status,200)
 const idle=(await read(self)).peers.find(p=>p.role===4)
 assert.deepEqual(idle,fifth,'renewed idle account remains exactly at confirmed position after 4 seconds')
 assert.equal(f.stats.writes,writes,'no checkpoint write on idle renewal/snapshot')
 await f.expirePeer(2,'checkpoint');assert.ok(!(await read(self)).peers.some(p=>p.role===2))
 await f.expirePeer(3,'leaseSoon')
 const nearExpiry=await read(self)
 assert.ok(nearExpiry.peers.some(p=>p.role===3));assert.ok(nearExpiry.until<=Date.now()+1200)
 await new Promise(r=>setTimeout(r,1300))
 assert.ok(!(await read(self)).peers.some(p=>p.role===3),'expired disconnect without release disappears')
 assert.equal((await reader(players[3].h,{op:'account-peers'})).status,403)
 await release(players[4]);assert.ok(!(await read(self)).peers.some(p=>p.role===4))
 assert.equal((await reader(players[4].h,{op:'account-peers'})).status,403)
 const rejoin=await login(4,'dkrc');assert.ok(rejoin.m.generation>players[4].m.generation)
 assert.ok(!(await read(self)).peers.some(p=>p.role===4),'old checkpoint belongs to released nonce')
 await start(rejoin);const next=(await read(self)).peers.find(p=>p.role===4)
 assert.equal(next.serial,1);assert.equal(next.generation,rejoin.m.generation)
 console.log('PASS actual PGlite authenticated five-seat movement projection, precise checkpoint, foreign/released/expired/invalid checkpoint denial, stationary renewal, no ghost on rejoin, no private fields')
}finally{for(const h of live)await f.adapter.session({op:'account-release'},h).catch(()=>{});await f.close()}
