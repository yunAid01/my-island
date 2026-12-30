import test from 'node:test'
import assert from 'node:assert/strict'
import {roomSyncCalls} from '../../src/app/network/room-sync-calls.ts'
import {readRoomSnapshot} from '../../src/render/room/room-sync-client.ts'
import {roomRefreshPosition} from '../../src/render/room/refresh-position.ts'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {roomDefaults} from '../../src/world/homes/room-decor.ts'
import {furnitureBlocks,firstSpace} from '../../src/world/furniture/furniture.ts'
const ticket='test.'+'x'.repeat(43)
const plan=housePlan(0),piece=firstSpace(plan,[],3),finish={...roomDefaults(0),desk:1}
function snapshot(revision){return {world:'kkuik',owner:0,level:0,revision,rooms:[{room:0,finish:{...finish,wall:revision},pieces:[piece]}]}}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
test('active visits refresh committed revisions monotonically for two independent peers and stop after exit',async()=>{
 let now=1000,revision=1,requests=0,approvals=0,questions=0
 const peers=[],seen=[],positions=[-1,-1,-1],blocked=[false,false,false]
 const pending=new Map()
 for(let role=0;role<3;role++){
  const api={
   challenge:async()=>ticket,
   approve:async()=>{approvals++;return ticket},
   read:async(owner,_grant,after)=>{requests++;return readRoomSnapshot(snapshot(revision),owner,after)}
  }
  const host={role:()=>role,name:String,notice:()=>{},send(to,m){queueMicrotask(()=>peers[to].hear(role,m));return true},
   question(_name,answer){questions++;pending.set(questions,answer);return ()=>{}},prepare:async()=>true,
   welcome(s){positions[role]=s.owner;seen[role]=s;return true},inside:owner=>positions[role]===owner,
   refresh(s){if(blocked[role])return false;seen[role]=s;return true}}
  peers.push(roomSyncCalls(api,host,()=>now))
 }
 for(const peer of peers.slice(1))assert.ok(peer.ask(0))
 await flush();assert.equal(questions,2);assert.equal(requests,0)
 for(const answer of pending.values())answer(true)
 await flush();assert.equal(approvals,2);assert.equal(requests,2);assert.deepEqual(seen[1],seen[2])
 now+=4999;peers.forEach(p=>p.tick());await flush();assert.equal(requests,2)
 now++;revision=2;blocked[1]=true;peers.forEach(p=>p.tick());await flush();peers.forEach(p=>p.tick())
 assert.equal(seen[1].revision,1);assert.equal(seen[2].revision,2);assert.equal(requests,4)
 blocked[1]=false;peers.forEach(p=>p.tick());assert.deepEqual(seen[1],seen[2])
 positions[1]=-1;now+=5000;revision=3;peers.forEach(p=>p.tick());await flush();peers.forEach(p=>p.tick())
 assert.equal(seen[1].revision,2);assert.equal(seen[2].revision,3);assert.equal(requests,5)
 now+=300000;peers.forEach(p=>p.tick());await flush();assert.equal(requests,5)
})
test('snapshot rejects stale or different owner/world, and collision refresh keeps position unless needed',()=>{
 assert.equal(readRoomSnapshot(snapshot(1),0,1),undefined)
 assert.equal(readRoomSnapshot(snapshot(1),1,0),undefined)
 assert.equal(readRoomSnapshot({...snapshot(1),world:'other'},0,0),undefined)
 assert.equal(readRoomSnapshot({...snapshot(1),rooms:[{room:0,finish,pieces:[{...piece,x:999}]}]},0,0),undefined)
 assert.deepEqual(roomRefreshPosition(plan,[piece],0,plan.entry),{x:0,z:plan.entry})
 const moved=roomRefreshPosition(plan,[piece],piece.x,piece.z)
 assert.ok(moved&&plan.clear(moved.x,moved.z)&&!furnitureBlocks([piece],moved.x,moved.z))
 assert.ok(Math.hypot(moved.x-piece.x,moved.z-piece.z)<3)
})
