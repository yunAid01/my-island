import test from 'node:test'
import assert from 'node:assert/strict'
import {yardCenter,yardSpot,nearNursery,nurseryBlocked,nurseryReserved} from '../src/world/homes/boksul-yard.ts'
import {ground} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'
import {settle} from '../src/world/talk/community.ts'
import {nearYard} from '../src/world/homes/yard.ts'

test('the kindergarten sits on flat land with a clear lawn, a solid fence and an open gate',()=>{
 const {x,z}=yardCenter
 for(let i=-6;i<=6;i+=.25)for(let j=-7.75;j<=4;j+=.25){
  assert.equal(ground('home',0,x+i,z+j),0)
  assert.ok(!nearYard(x+i,z+j)&&nurseryReserved(x+i,z+j))
  if(Math.abs(i)<=4.35&&Math.abs(j)<=2.95){
   assert.ok(nearNursery(x+i,z+j))
   assert.ok(!nurseryBlocked(x+i,z+j))
  }
 }
 for(const side of [-1,1]){
  assert.ok(nurseryBlocked(x+side*5.9,z)&&nurseryBlocked(x+side*3,z+3.9))
  assert.ok(nurseryBlocked(x+side*3,z-5))
 }
 assert.ok(!nearNursery(x,z+7))
 assert.ok(!nurseryBlocked(yardSpot.x,yardSpot.z)&&nearNursery(yardSpot.x,yardSpot.z))
 const homes=settle('home',0).residents
 const pass=(u,v)=>ground('home',0,u,v)!==null&&!nurseryBlocked(u,v)&&
  !homes.some(h=>Math.abs(h.x-u)<2.04&&Math.abs(h.z-1.45-v)<1.86)
 for(const u of [-.86,.86])assert.ok(route({x:u,z:1.6},yardSpot,pass).length)
 assert.deepEqual(route(yardSpot,yardCenter,pass),[yardCenter])
})
