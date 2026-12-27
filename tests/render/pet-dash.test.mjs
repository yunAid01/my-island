import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drawDash} from '../../src/render/social/pet-dash.ts'
test('running off with a pet keeps the original rig, restores the trail even on draw failure',()=>{
 const root=new T.Group(),pet=new T.Group()
 root.position.set(2,1,3);root.rotation.y=Math.PI/2
 pet.position.set(5,0,-3);pet.scale.setScalar(.85);pet.rotation.set(.2,.3,.4)
 const start=pet.clone(),props={root,cradle(){this.holding=true}}
 assert.throws(()=>drawDash(props,pet,2,()=>{
  assert.equal(props.holding,true)
  assert.ok(pet.position.x>2.4&&pet.position.y>1.2&&Math.abs(pet.position.z-3)<.05)
  assert.ok(pet.scale.y<.8)
  throw Error('render')
 }),/render/)
 assert.deepEqual(pet.position,start.position)
 assert.deepEqual(pet.quaternion.toArray(),start.quaternion.toArray())
 assert.deepEqual(pet.scale,start.scale)
})
