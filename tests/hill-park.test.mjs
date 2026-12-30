import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround} from '../src/world/travel/journey.ts'
import {parkBlocked,parkGoal,parkReserved} from '../src/world/homestead/hill-park.ts'
import {parkSeatAt,parkSeats,seatFloor,swingAngle,swingFeet} from '../src/world/homestead/park-seats.ts'
import {hillHamletFootprint} from '../src/world/residents/club/hill-footprint.js'
import {runningLoop} from '../src/world/residents/club/group-run-route.ts'
import {westStationReserved} from '../src/world/homestead/west-station-geometry.js'
import {stationDoor} from '../src/world/city/city.ts'
import {assertHomeRoute,pass} from './support/home-walk-fixture.mjs'

test('the hill park keeps to its old lawn, clear of the hill homes, the station and the running loop',()=>{
 let solid=0
 for(let x=-40;x<=-4;x+=.2)for(let z=-126;z<=-98;z+=.2)if(parkBlocked(x,z)){
  solid++
  assert.ok(parkReserved(x,z,.6),[x,z].join())
  assert.ok(!hillHamletFootprint(x,z,1.5)&&!westStationReserved(x,z))
 }
 assert.ok(solid>500)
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
test('the station leads on foot to the arch, the gazebo floor and the swings',()=>{
 assertHomeRoute(stationDoor,parkGoal,'hill park arch')
 assertHomeRoute(parkGoal,{x:-31,z:-117},'gazebo')
 assertHomeRoute({x:-31,z:-117},{x:-15.75,z:-116.05},'swings')
})
