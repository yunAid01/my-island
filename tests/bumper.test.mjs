import test from 'node:test'
import assert from 'node:assert/strict'
import {bumperRound,advanceRound,bumperBounds} from '../src/world/bumper.ts'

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
