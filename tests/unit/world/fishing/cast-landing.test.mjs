import test from 'node:test'
import assert from 'node:assert/strict'
import {basins,depthAt} from '../../../../src/world/land/basins.ts'
import {waterTarget,maxCastDrop} from '../../../../src/world/waterpark/waters.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'
import {tideLine} from '../../../../src/world/harbor/marina.ts'

test('a line thrown at a pond lands in it from every bank and every distance',()=>{
 for(const b of basins)if(b.id!=='deep')for(let i=0;i<24;i++)for(const back of [.7,1.4,2.2]){
  // Walk straight out from the middle until the shore, then step back a little.
  const a=i*Math.PI/12;let d=0
  while(depthAt(b.id,b.x+d*Math.sin(a),b.z+d*Math.cos(a)))d+=.05
  const x=b.x+(d+back)*Math.sin(a),z=b.z+(d+back)*Math.cos(a)
  if(depthAt(b.id,x,z))continue
  const t=waterTarget(b.id,0,x,z,a+Math.PI)
  const standing=walkingGround(b.id,0,x,z)
  if(standing!==null&&standing-b.y>maxCastDrop){
   assert.ok(!t||t.kind!=='pool'&&standing-tideLine<=maxCastDrop,b.id+' high bank '+i+' '+back)
   continue
  }
  assert.equal(t?.kind,'pool',b.id+' '+i+' '+back)
  const at=depthAt(b.id,x+t.distance*Math.sin(t.yaw),z+t.distance*Math.cos(t.yaw))
  assert.ok(at,b.id+' cast '+t.distance+' m missed the pond from '+back+' m')
 }
})
