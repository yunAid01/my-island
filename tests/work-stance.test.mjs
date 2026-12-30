import test from 'node:test'
import assert from 'node:assert/strict'
import {workStance,atWorkReach,frontWorkView,angleDelta} from '../src/world/forge/work-stance.ts'
import {waterTarget,pond} from '../src/world/waterpark/waters.ts'
import {harbor} from '../src/world/harbor/harbor.ts'

test('working from all four sides keeps a nearby stance and faces the contact point',()=>{
 const target={x:7,z:-4},reach=1.34
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.81,-2.4]){
  const actor={x:target.x-Math.sin(yaw)*reach,z:target.z-Math.cos(yaw)*reach}
  const stance=workStance(actor,target,reach)
  assert.ok(stance.inPlace)
  assert.ok(Math.abs(stance.x-actor.x)<1e-8&&Math.abs(stance.z-actor.z)<1e-8)
  assert.ok(Math.abs(angleDelta(yaw,stance.yaw))<1e-8)
  assert.ok(atWorkReach(actor,target,reach))
 }
})
test('nearby approach uses the same side while a remote selection retains the legacy entrance',()=>{
 const target={x:7,z:-4}
 assert.deepEqual(workStance({x:7,z:8},target,1.34),{x:7,z:-2.66,yaw:Math.PI,inPlace:false})
 const east=workStance({x:9.5,z:-4},target,1.34)
 assert.ok(Math.abs(east.x-8.34)<1e-8&&Math.abs(east.z+4)<1e-8)
 assert.ok(atWorkReach(east,target,1.34))
 assert.ok(!atWorkReach(target,target,1.34))
})
test('work camera preserves an existing front view and otherwise frames the face from a side',()=>{
 for(const actor of [-Math.PI,-1,0,1,Math.PI]){
  for(const camera of [-Math.PI,-2,-1,0,1,2,Math.PI]){
   const goal=frontWorkView(actor,camera)
   assert.ok(Math.cos(angleDelta(goal,actor))>=Math.cos(.9)-1e-8)
   if(Math.abs(angleDelta(camera,actor))<=.9)assert.ok(Math.abs(angleDelta(goal,camera))<1e-8)
  }
 }
})
test('fishing on the water-facing edge of a pond keeps the existing cast heading',()=>{
 const p=pond('home')
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const x=p.x-Math.sin(yaw)*(p.r+1.1),z=p.z-Math.cos(yaw)*(p.r+1.1)
  const result=waterTarget('home',0,x,z,yaw)
  assert.ok(result)
  assert.ok(Math.abs(angleDelta(result.yaw,yaw))<1e-7)
 }
})


test('pier casting preserves a valid sideways heading instead of forcing north',()=>{
 const p=harbor('home',0)
 for(const yaw of [0,Math.PI/2,-Math.PI/2]){
  const result=waterTarget('home',0,p.x,p.end-1.34,yaw)
  assert.equal(result?.kind,'sea')
  assert.ok(Math.abs(angleDelta(result.yaw,yaw))<1e-7)
 }
})
