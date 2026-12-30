import test from 'node:test'
import assert from 'node:assert/strict'
import {travelPetPose} from '../src/world/pets/travel-pet-follow.ts'
import {cityClear,cityEntry} from '../src/world/city/city.ts'
import {parkClear} from '../src/world/park/theme-park.ts'
test('travel pets have distinct slots and stay within the owner formation',()=>{
 const owner={x:0,z:0,yaw:0},all=Array.from({length:4},(_,slot)=>travelPetPose(owner,slot,.05,()=>true))
 assert.ok(all.every(p=>p.z<0&&Math.hypot(p.x,p.z)<4))
 assert.equal(new Set(all.map(p=>p.x+','+p.z)).size,4)
})
test('a follower approaches safely, cannot step through a wall, and resets after a scene transition',()=>{
 const owner={x:4,z:0,yaw:Math.PI/2},clear=(x,z)=>x<2||x>2.5
 let p={x:1.8,z:0,yaw:0,distance:0}
 for(let i=0;i<30;i++){p=travelPetPose(owner,0,.05,clear,p);assert.ok(clear(p.x,p.z));assert.ok(p.x<2)}
 const next=travelPetPose({x:20,z:20,yaw:0},0,.05,()=>true,p)
 assert.ok(Math.hypot(next.x-20,next.z-20)<4);assert.equal(next.distance,0)
})
test('spawn near real city station and park pier only on accessible ground',()=>{
 for(const [owner,clear] of [[{...cityEntry,yaw:Math.PI},cityClear],[{x:0,z:13,yaw:0},parkClear]]){
  for(let slot=0;slot<4;slot++){const p=travelPetPose(owner,slot,.05,clear);assert.ok(clear(p.x,p.z))}
 }
})
