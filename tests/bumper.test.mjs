import test from 'node:test'
import assert from 'node:assert/strict'
import {bumperRound,advanceRound,bumperBounds} from '../src/world/park/bumper.ts'

test('a real 45-second round keeps four cars on the rink and freezes at zero',()=>{
 const round=bumperRound(),actors=round.cars
 assert.equal(actors.length,4)
 const start=structuredClone(actors)
 let last
 for(let i=0;i<450;i++){
  last=advanceRound(round,.1,Math.sin(i*.16),Math.cos(i*.16),i%32===0)
  for(const c of actors){
   assert.ok(Math.abs(c.x)<=bumperBounds.x&&Math.abs(c.z)<=bumperBounds.z)
   assert.ok([c.x,c.z,c.vx,c.vz,c.yaw].every(Number.isFinite))
  }
  if(i===12)actors.forEach((c,j)=>assert.ok(Math.hypot(c.x-start[j].x,c.z-start[j].z)>1))
 }
 assert.ok(last.done)
 assert.equal(last.remaining,0)
 const frozen=structuredClone(round)
 advanceRound(round,2,-1,1,true)
 assert.deepEqual(round,frozen)
})

test('a charged hit transfers momentum and counts once, idle players earn no points',()=>{
 const game=bumperRound()
 const [a,b]=game.cars
 Object.assign(a,{x:0,z:0,vx:8,vz:0})
 Object.assign(b,{x:2.18,z:0,vx:0,vz:0})
 const result=advanceRound(game,.045,1,0,false)
 assert.equal(result.score,1)
 assert.ok(b.vx>a.vx)
 assert.equal(game.hits.length,1)
 assert.ok(game.hits[0].scored)
 assert.equal(advanceRound(game,.045,1,0,false).score,1)
 const unattended=bumperRound()
 assert.equal(advanceRound(unattended,50,0,0,false).score,0)
})

test('boost is edge triggered, recharges over 2.5 seconds and is not spent when parked',()=>{
 const game=bumperRound()
 assert.equal(advanceRound(game,.05,0,0,true).boostReady,true)
 advanceRound(game,.01,0,0,false)
 assert.equal(advanceRound(game,.08,-1,0,true).boostReady,false)
 assert.ok(game.cars[0].vx< -7)
 assert.equal(advanceRound(game,2.3,-1,0,true).boostReady,false)
 assert.equal(advanceRound(game,.2,-1,0,true).boostReady,true)
 advanceRound(game,.01,0,0,false)
 assert.equal(advanceRound(game,.01,1,1,true).boostReady,false)
})

test('walls rebound, bad time and overlapping spawns cannot corrupt motion',()=>{
 const game=bumperRound()
 const a=game.cars[0]
 Object.assign(a,{x:bumperBounds.x-.012,z:0,vx:8})
 advanceRound(game,.01,1,0,false)
 assert.ok(a.vx<0)
 assert.ok(game.hits.some(hit=>!hit.scored))
 const t=game.remaining
 advanceRound(game,NaN,1,1,true);advanceRound(game,-2,0,1,false)
 assert.equal(game.remaining,t)
 for(const c of game.cars)Object.assign(c,{x:0,z:0})
 advanceRound(game,.1,NaN,Infinity,true)
 assert.ok(game.cars.every(c=>Number.isFinite(c.x+c.z)))
})

import {validBumper,bumperFrame,bumperStatus,followFrame} from '../src/world/park/bumper.ts'
const controls=(x,z,boost=0,follow=false)=>({x,z,boost,follow})
test('guest commands affect only assigned cars and yield individual scores synchronized by host',()=>{
 const r=bumperRound(),clone=bumperRound()
 const [host,guest]=r.cars
 Object.assign(host,{x:0,z:0,vx:0,vz:0})
 Object.assign(guest,{x:2.18,z:0,vx:-8,vz:0})
 advanceRound(r,.05,0,0,false,[undefined,controls(-1,0,1)])
 assert.equal(bumperStatus(r,0).score,0)
 assert.equal(bumperStatus(r,1).score,1)
 assert.equal(bumperStatus(r,1).boostReady,false)
 assert.equal(bumperStatus(r,0).boostReady,true)
 assert.ok(host.vx<guest.vx)
 const first=bumperFrame(r)
 assert.ok(validBumper(first,true))
 followFrame(clone,first,.02)
 assert.equal(bumperStatus(clone,1).score,1)
 for(let i=0;i<30;i++)advanceRound(r,.1,0,0,false,[undefined,controls(-1,0,1)])
 assert.equal(bumperStatus(r,1).boostReady,true)
 advanceRound(r,.1,0,0,false,[undefined,controls(-1,0,2)])
 assert.equal(bumperStatus(r,1).boostReady,false)
 followFrame(clone,bumperFrame(r),.05)
 const remaining=clone.remaining
 followFrame(clone,first,.03)
 assert.ok(clone.remaining<remaining)
 assert.ok(JSON.stringify(first).length<640)
})

test('bumper pose limits untrusted steering, snapshots, scores and extra keys',()=>{
 const p=bumperFrame(bumperRound()),v=controls(1,0)
 assert.ok(validBumper(p,true)&&validBumper(v,false))
 assert.ok(!validBumper(p,false)&&!validBumper(v,true))
 for(const bad of [null,{},[],{...p,hidden:[]},{...v,hidden:[]},{...v,x:1.01},{...v,boost:-1},
  {...p,ms:45001},{...p,cars:p.cars.slice(0,3)}])assert.ok(!validBumper(bad))
 for(const i of p.cars[0].keys()){
  const q=structuredClone(p);q.cars[0][i]=1e9
  assert.ok(!validBumper(q))
 }
})

test('first person controls turn relative to the vehicle and reverse without spinning',()=>{
 const r=bumperRound(),c=r.cars[0]
 Object.assign(c,{x:0,z:0,yaw:Math.PI/2})
 advanceRound(r,.25,0,-1,false,[],true)
 assert.ok(c.x>.5&&Math.abs(c.z)<.01)
 advanceRound(r,.45,0,1,false,[],true)
 assert.ok(c.vx<0&&Math.abs(c.yaw-Math.PI/2)<.01)
 advanceRound(r,.25,1,0,false,[],true)
 assert.ok(c.yaw<Math.PI/2)
})

test('millimetre precision still permits contact with either edge of the padded rail',()=>{
 const r=bumperRound()
 Object.assign(r.cars[1],{x:bumperBounds.x,z:-bumperBounds.z})
 assert.ok(validBumper(bumperFrame(r),true))
})

test('the guest receives the last collision score even if its display clock runs out first',()=>{
 const host=bumperRound(),guest=bumperRound()
 host.remaining=.08
 followFrame(guest,bumperFrame(host),.08)
 followFrame(guest,bumperFrame(host),.12)
 assert.ok(!bumperStatus(guest,1).done)
 host.remaining=0;host.cars[1].score++
 followFrame(guest,bumperFrame(host),.01)
 assert.ok(bumperStatus(guest,1).done)
 assert.equal(bumperStatus(guest,1).score,1)
})
