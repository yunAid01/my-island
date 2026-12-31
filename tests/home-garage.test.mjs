import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {garageDoor,garageReserved,garageSolid,garageSpot,parkedHere,pullOut} from '../src/world/homes/home-garage.ts'
import {hidden,onFloor,petHouseSolid,petSpot} from '../src/world/pet-home/spot.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {hillHamletSolid} from '../src/world/residents/club/hill-footprint.js'
import {jettyReserved} from '../src/world/boats/moorings.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
setWestStationLayout(true)
const floor=(x,z)=>walkingGround('home',0,x,z),taken=(x,z)=>homeSolid(x,z,.3)||hillHamletSolid(x,z)||jettyReserved(x,z)
test('every home has room for a garage and wardrobe, clear of the house, the road and the jetty',()=>{
 for(const role of [0,1,2,3,4]){
  const s=garageSpot(role,floor,taken);assert.ok(s,'lot '+role)
  for(const u of [-1.6,0,1.6,3.6])for(const v of [-2,0,2]){const p=onFloor(s,u,v);assert.ok(!taken(p.x,p.z));assert.notEqual(floor(p.x,p.z),null)}
  const bay=onFloor(s,0,0),out=pullOut(s),dress=onFloor(s,2.7,1.9)
  assert.ok(garageSolid(s,bay.x,bay.z)&&!garageSolid(s,out.x,out.z)&&!garageSolid(s,dress.x,dress.z))
  assert.equal(garageDoor(s,out.x,out.z),'garage');assert.equal(garageDoor(s,dress.x,dress.z),'wardrobe');assert.equal(garageDoor(s,bay.x,bay.z),undefined)
  assert.ok(garageReserved(s,out.x,out.z))
  // Something the owner built there sends it to another place, or away.
  const next=garageSpot(role,floor,(x,z)=>taken(x,z)||Math.hypot(x-s.x,z-s.z)<3);if(next)assert.ok(Math.hypot(next.x-s.x,next.z-s.z)>2)
 }
 assert.equal(garageSpot(0,()=>null,()=>false),undefined);assert.equal(garageSpot(0,()=>0,()=>true),undefined)
})
test('the garage shows what was ridden last, or the best one that fits under the roof',()=>{
 assert.equal(parkedHere({miles:0}),'bike')
 const all={miles:0,garage:['motorbike','car','dragon']}
 assert.equal(parkedHere(all),'car');assert.equal(parkedHere(all,'motorbike'),'motorbike');assert.equal(parkedHere(all,'dragon'),'car');assert.equal(parkedHere(all,'tank'),'car')
})
test('beside a pet house the garage still stands in the open, not behind the willow',()=>{
 for(const role of [0,1,2,3,4]){
  const pet=petSpot(role,floor,taken),s=garageSpot(role,floor,(x,z)=>taken(x,z)||petHouseSolid(pet,x,z))
  assert.ok(s,'lot '+role);assert.ok(!hidden(s,7,16,t=>t.kind==='willow'),'lot '+role)
 }
})
