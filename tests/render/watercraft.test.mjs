import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {watercraftModel} from '../../src/render/boats/watercraft-model.ts'
import {watercraft,craftOrder} from '../../src/world/boats/watercraft.js'
test('four distinct craft have actual geometry, grounded seats and fit the safe waterway clearance',()=>{
 const extents=[]
 for(const id of craftOrder){
  const {root,seat}=watercraftModel(id)
  root.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(root,true),size=bounds.getSize(new T.Vector3())
  extents.push([size.x.toFixed(2),size.y.toFixed(2),size.z.toFixed(2)].join(','))
  assert.ok(root.children.length>0&&size.x>1&&size.y>.4&&size.z>2,id)
  assert.ok(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x),Math.abs(bounds.min.z),Math.abs(bounds.max.z))<=watercraft[id].clearance,id)
  assert.ok(bounds.containsPoint(seat),id)
  assert.ok(bounds.max.y>=seat.y+.25,id)
 }
 assert.equal(new Set(extents).size,4)
})
