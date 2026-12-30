import test from 'node:test'
import assert from 'node:assert/strict'
import {approachHeight,galaxyHeight,trainPose} from '../src/world/travel/rail-profile.ts'

test('level platforms rise smoothly to the same gradient as the two ends of the star route',()=>{
 for(const x of [-3,0,3])assert.equal(approachHeight(x),0)
 assert.ok(approachHeight(-13.5)>1.4&&approachHeight(13.5)>1.4)
 assert.ok(galaxyHeight(59)>10)
 for(const s of [-1,1]){
  const exit=trainPose(approachHeight,13.5*s)
  const link=trainPose(galaxyHeight,s===1?0:118)
  assert.ok(Math.abs(exit.pitch-link.pitch)<.035)
 }
})
test('all four wheel treads follow both grades within four centimetres',()=>{
 for(const profile of [approachHeight,galaxyHeight]){
  for(let x=-14;x<=118;x+=.25){
   const p=trainPose(profile,x)
   for(const axle of [-2.16,-.86,.44,1.74]){
    const contactX=x+axle*Math.cos(p.pitch)
    const contactY=p.y+axle*Math.sin(p.pitch)
    assert.ok(Math.abs(profile(contactX)-contactY)<.04)
   }
  }
 }
})

import {railDistance} from '../src/world/travel/rail-profile.ts'
test('wheel phase continues across both joins',()=>{
 assert.equal(railDistance(13.5,false,false),railDistance(0,true,false))
 assert.ok(Math.abs(railDistance(118,true,false)-railDistance(-13.5,false,true))<1e-8)
 assert.ok(railDistance(0,false,true)>145)
})
