import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround} from '../src/world/travel/journey.ts'
import {parkReserved} from '../src/world/homestead/hill-park.ts'
import {parkBlocked,parkFireSeats,parkGates,parkGazebo,parkGoal} from '../src/world/homestead/park-plan.ts'
import {parkFireRestSeats,restSeatAt} from '../src/world/homestead/rest-seats.ts'
import {parkSeatAt,parkSeats,seatFloor,swingAngle,swingFeet} from '../src/world/homestead/park-seats.ts'
import {hillHamletFootprint} from '../src/world/residents/club/hill-footprint.js'
import {runningLoop} from '../src/world/residents/club/group-run-route.ts'
import {westStationReserved} from '../src/world/homestead/west-station-geometry.js'
import {stationDoor} from '../src/world/city/city.ts'
import {assertHomeRoute,pass} from './support/home-walk-fixture.mjs'

test('the hill park keeps to its lawn inside the running track, clear of the hill homes, the station and the running loop',()=>{
 let solid=0
 for(let x=-50;x<=14;x+=.2)for(let z=-146;z<=-98;z+=.2)if(parkBlocked(x,z)){
  solid++
  assert.ok(parkReserved(x,z,.2),[x,z].join())
  assert.ok(!hillHamletFootprint(x,z,1.5)&&!westStationReserved(x,z))
 }
 assert.ok(solid>1500)
 assert.ok(runningLoop())
})
test('every seat is found by its spot alone and has free ground to stand up on',()=>{
 for(const s of parkSeats){
  assert.equal(parkSeatAt(s.x,s.z),s)
  assert.ok(pass(s.x+Math.sin(s.yaw)*.95,s.z+Math.cos(s.yaw)*.95),JSON.stringify(s))
  assert.equal(walkingGround('home',0,s.x,s.z),seatFloor)
 }
 for(const [i,s] of parkSeats.entries())for(const o of parkSeats.slice(i+1))assert.ok(Math.hypot(s.x-o.x,s.z-o.z)>.9)
})
test('a swinging rider stays recognisable, above the lawn and on the ropes',()=>{
 for(const s of parkSeats.filter(s=>s.swing!==undefined))for(let t=0;t<12;t+=.05){
  const feet=swingFeet(swingAngle(t,s.swing,.42))
  assert.ok(feet.y>=seatFloor&&feet.y<seatFloor+.3);assert.equal(parkSeatAt(s.x,s.z+feet.z),s)
 }
})
test('the station and the sea stairs lead on foot through both gates to the pavilion, the swings and the fire',()=>{
 assertHomeRoute(stationDoor,parkGoal,'hill park arch')
 assertHomeRoute({x:16,z:-137},parkGates[1],'east gate')
 assertHomeRoute(parkGoal,parkGazebo,'pavilion')
 assertHomeRoute(parkGazebo,{x:-30.65,z:-120.05},'swings')
 assertHomeRoute({x:-30.65,z:-120.05},{x:-33.5,z:-132.2},'fire')
})
test('twelve places round the park fire face it and leave room to stand up',()=>{
 assert.equal(parkFireRestSeats.length,parkFireSeats.length*2)
 for(const s of parkFireRestSeats){
  const x=s.x+Math.sin(s.yaw)*.95,z=s.z+Math.cos(s.yaw)*.95
  assert.ok(Math.hypot(x-s.fire.x,z-s.fire.z)<Math.hypot(s.x-s.fire.x,s.z-s.fire.z)-.85)
  assert.ok(pass(x,z));assert.equal(restSeatAt(s.x,s.z),s);assert.ok(s.y>seatFloor)
 }
})
