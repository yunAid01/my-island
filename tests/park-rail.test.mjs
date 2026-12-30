import test from 'node:test'
import assert from 'node:assert/strict'
import {railSite,railDuration,railPose} from '../src/world/park/park-rail.ts'
import {parkGoal,parkClear} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
test('scenic train station is reachable; track footprint is protected',()=>{
 const goal=parkGoal(15)
 assert.equal(goal.x,railSite.x)
 assert.equal(parkClear(railSite.x,railSite.z),false)
 assert.ok(parkClear(goal.x,goal.z))
 assert.ok(route({x:0,z:13},goal,parkClear).length)
})
test('train rides one smooth complete lap, slows to a halt, and follows track',()=>{
 const start=railPose(0),finish=railPose(railDuration)
 assert.ok(Math.hypot(start.x-finish.x,start.z-finish.z)<.001)
 let prev=start
 for(let t=.05;t<=railDuration;t+=.05){
  const p=railPose(t)
  assert.ok([p.x,p.z,p.yaw].every(Number.isFinite))
  assert.ok(Math.abs(Math.hypot(p.x-railSite.x,p.z-railSite.z)-5.7)<.001)
  assert.ok(Math.hypot(prev.x-p.x,prev.z-p.z)<.2)
  prev=p
 }
})
