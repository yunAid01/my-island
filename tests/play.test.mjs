import test from 'node:test'
import assert from 'node:assert/strict'
import {slide,withinReach,playNames} from '../src/world/fair/play.ts'
import {readPose} from '../src/world/talk/pair.ts'
test('toy hammer range includes starting pair and excludes distant or vertically separated players',()=>{
 const p={x:0,y:0,z:0}
 assert.ok(withinReach(p,{...p,x:1.72}))
 assert.ok(!withinReach(p,{...p,x:3}))
 assert.ok(!withinReach(p,{...p,y:2}))
})
test('sled coasts and brakes after release, limits diagonal speed',()=>{
 const a=slide({x:0,z:0},1,1,.05)
 const b=slide(a,0,0,.05)
 assert.ok(b.x>0&&b.x<a.x&&b.x===b.z)
 assert.ok(Math.hypot(a.x,a.z)<=1)
})
test('only known games pass the network pose filter',()=>{
 for(const action of [...Object.keys(playNames),'invented']){
 const p={role:1,zone:'home',seed:0,x:1,y:2,z:3,yaw:0,wave:false,action,age:0}
 assert.equal(!!readPose(p,0),action!=='invented')
 }
})
