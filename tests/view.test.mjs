import test from 'node:test'
import assert from 'node:assert/strict'
import {viewYaw,walkingAxes,flutter} from '../src/world/view.ts'
import {ids} from '../src/world/terrain.ts'
import {advance,landing} from '../src/world/journey.ts'
import {harbor} from '../src/world/harbor.ts'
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
