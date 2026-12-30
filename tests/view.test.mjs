import test from 'node:test'
import assert from 'node:assert/strict'
import {viewYaw,walkingAxes,flutter} from '../src/world/land/view.ts'
import {ids} from '../src/world/land/terrain.ts'
import {advance,landing} from '../src/world/travel/journey.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
test('arrow and WASD movement stays on the pier axis with an angled camera',()=>{
 assert.ok(viewYaw>.35)
 for(const id of ids)for(const key of ['ArrowUp','KeyW']){
  const dir=walkingAxes(new Set([key]),0,0)
  const start=landing(id,0)[0]
  let point={...start}
  for(let j=0;j<300&&point.z>harbor(id,0).start+.3;j++)
   point=advance(id,0,point.x,point.z,dir.x,dir.z,.05)
  assert.equal(point.x,start.x)
  assert.ok(point.z<=harbor(id,0).start+.3,id)
 }
 assert.deepEqual(walkingAxes(new Set(['ArrowRight','KeyD']),0,0),{x:1,z:0})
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

test('manual orbit is bounded and resets to the original perspective',async()=>{
 const {adjustOrbit}=await import('../src/world/land/view.ts')
 const a=adjustOrbit({yaw:0,pitch:0},24,-23)
 assert.ok(a.yaw>0&&a.pitch<0)
 const b=adjustOrbit(a,5000,-5000)
 assert.ok(b.yaw<=Math.PI/3&&b.pitch>=-.23)
 assert.deepEqual(adjustOrbit(b,0,0,true),{yaw:0,pitch:0})
})
