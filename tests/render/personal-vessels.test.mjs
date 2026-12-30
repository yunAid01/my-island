import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {personalVessel} from '../../src/render/boats/personal-vessels.ts'
import {personalCraftOrder,personalBoats} from '../../src/world/boats/personal-fleet.ts'
test('ten distinguishable craft geometries with seats and sufficient radius',()=>{
 const shapes=[]
 for(const id of personalCraftOrder){
  const {root,seat}=personalVessel(id);const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3())
  assert.ok(box.containsPoint(seat),id+' seat must fit')
  assert.ok(Math.max(Math.abs(box.min.x),Math.abs(box.max.x),Math.abs(box.min.z),Math.abs(box.max.z))<=personalBoats[id].clearance,id+' clearance')
  let vertices=0;root.traverse(o=>{if(o instanceof T.Mesh)vertices+=o.geometry.getAttribute('position').count})
  assert.ok(vertices>500&&vertices<1_000_000,id+' vertex budget')
  shapes.push([size.x.toFixed(2),size.y.toFixed(2),size.z.toFixed(2)].join(','))
 }
 assert.equal(new Set(shapes).size,personalCraftOrder.length)
})
