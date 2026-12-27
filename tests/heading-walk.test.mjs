import test from 'node:test'
import assert from 'node:assert/strict'
import {headingWalk} from '../src/world/heading-walk.ts'
import {wrapHeading} from '../src/world/stride.ts'
const input=(forward=false,turn=0,reverse=false)=>({forward,turn,reverse})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8)
test('up moves in the avatar heading, left and right only turn, up and turn follows a curve',()=>{
 const step=headingWalk()
 for(const yaw of [0,Math.PI/2,-2.7]){
  const out=step(input(true),yaw,.05)
  close(out.x,Math.sin(yaw));close(out.z,Math.cos(yaw));close(out.yaw,yaw)
  for(const turn of [-1,1]){
   const standing=step(input(false,turn),yaw,.05)
   close(standing.x,0);close(standing.z,0);assert.ok(turn*wrapHeading(standing.yaw-yaw)<0)
   const moving=step(input(true,turn),yaw,.05)
   close(moving.x,Math.sin(moving.yaw));close(moving.z,Math.cos(moving.yaw))
  }
 }
})
test('one down press smoothly turns 180 degrees in place, even on release; holding does not repeat',()=>{
 const step=headingWalk();let yaw=.3
 for(let i=0;i<40;i++){
  const out=step(input(false,0,i===0),yaw,.05)
  if(out){close(out.x,0);close(out.z,0);assert.ok(Math.abs(wrapHeading(out.yaw-yaw))<=.25);yaw=out.yaw}
 }
 close(Math.abs(wrapHeading(yaw-.3)),Math.PI)
 assert.equal(step(input(),yaw,.05),undefined)
})
test('reset and disabled modes cancel a pending reversal',()=>{
 const step=headingWalk()
 step(input(false,0,true),0,.05);step.reset()
 assert.equal(step(input(),0,.05),undefined)
 step(input(false,0,true),0,.05)
 assert.equal(step(input(),0,.05,false),undefined)
 assert.equal(step(input(),0,.05),undefined)
})
