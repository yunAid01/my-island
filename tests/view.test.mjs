import test from 'node:test'
import assert from 'node:assert/strict'
import {viewYaw,walkingAxes,flutter} from '../src/world/view.ts'
import {ids} from '../src/world/terrain.ts'
test('oblique controls align to the screen and preserve stick magnitude',()=>{
 assert.ok(viewYaw>.35&&viewYaw<.65)
 const a=walkingAxes(0,-1,true)
 assert.ok(Math.abs(a.x+Math.sin(viewYaw))<1e-6)
 assert.ok(Math.abs(Math.hypot(a.x,a.z)-1)<1e-6)
 assert.deepEqual(walkingAxes(1,0,false),{x:1,z:0})
})
test('flag hoist stays pinned and every free edge moves',()=>{
 const ends=new Set()
 for(const id of ids){
  assert.deepEqual(flutter(id,0,.3,1),{rise:0,depth:0})
  const tip=flutter(id,1,.3,1)
  assert.notDeepEqual(tip,flutter(id,1,.3,2))
  ends.add(tip.depth)
 }
 assert.equal(ends.size,ids.length)
})
