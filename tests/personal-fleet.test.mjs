import test from 'node:test'
import assert from 'node:assert/strict'
import {personalFleet,validFleet,personalCraftOrder,personalBoats,buyPersonalBoat,selectPersonalBoat,personalBerth,departPersonalDock,returnPersonalDock,cruiseWater,allowedWater} from '../src/world/boats/personal-fleet.ts'
test('personal progression purchases once, preserves balances, and rejects invalid or unaffordable purchases',()=>{
 const a=personalFleet(12000),b=personalFleet(12000)
 assert.equal(buyPersonalBoat(a,'cruise'),false)
 for(const id of personalCraftOrder.slice(1)){
  const before=a.miles;assert.ok(buyPersonalBoat(a,id));assert.equal(a.miles,before-personalBoats[id].price);assert.equal(buyPersonalBoat(a,id),false)
 }
 assert.equal(buyPersonalBoat(a,undefined),false);assert.ok(validFleet(JSON.parse(JSON.stringify(a))));assert.equal(b.miles,12000);assert.deepEqual(b.owned,['raft'])
 assert.ok(selectPersonalBoat(a,'raft'));assert.equal(selectPersonalBoat(b,'yacht'),false)
 assert.equal(validFleet({miles:10,owned:['raft','raft'],equipped:'raft'}),false)
 assert.equal(validFleet({miles:-1,owned:['raft'],equipped:'raft'}),false)
})
test('five individual berths support every vessel and return to only own berth',()=>{
 for(let n=0;n<5;n++)for(const id of personalCraftOrder){
  const f=personalFleet(12000);for(const k of personalCraftOrder.slice(1))buyPersonalBoat(f,k);selectPersonalBoat(f,id)
  const v=departPersonalDock(f,n);assert.ok(v);assert.ok(allowedWater(v.motion,id));assert.deepEqual(v.motion,personalBerth(n))
  for(let k=0;k<1000;k++) {
   const angle=k/100;v.motion=cruiseWater(v.motion,id,Math.sin(angle),Math.cos(angle),.08);assert.ok(allowedWater(v.motion,id));assert.ok(v.motion.speed>=0&&v.motion.speed<=personalBoats[id].speed)
  }
  assert.deepEqual(returnPersonalDock(v),personalBerth(n));assert.notDeepEqual(returnPersonalDock(v),personalBerth((n+1)%5))
 }
 assert.equal(personalBerth(-1),undefined);assert.equal(personalBerth(5),undefined)
})
test('land and out of bounds are blocked even under corrupt inputs',()=>{
 for(const id of personalCraftOrder){
  assert.equal(allowedWater({x:0,z:0},id),false)
  assert.equal(allowedWater({x:5,z:37.4},id),false)
  assert.equal(allowedWater({x:-12,z:30},id,[{x:-12,z:30,clearance:3}]),false)
  assert.equal(allowedWater({x:Infinity,z:10},id),false)
  const result=cruiseWater({x:0,z:0,yaw:NaN,speed:Infinity},id,NaN,Infinity,Infinity)
  assert.ok(allowedWater(result,id));assert.ok(Object.values(result).every(Number.isFinite))
 }
})
