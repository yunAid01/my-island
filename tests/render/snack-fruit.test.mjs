import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {snackModel} from '../../src/render/plaza/snack-model.ts'

const kinds=['apple','orange','peach']
test('each fruit has a different profile and a real indentation at the bite',()=>{
 const shapes=new Set()
 for(const kind of kinds){
  const {root,update}=snackModel(kind)
  const fruit=root.getObjectByName('orchard-fruit')
  assert.ok(fruit)
  update(1.3)
  const skin=fruit.geometry
  const face=skin.attributes.position
  shapes.add(face.getX(0)+' '+face.getY(0))
  update(1.65)
  const bitten=fruit.geometry
  assert.notEqual(skin,bitten)
  assert.ok(bitten.attributes.color)
  assert.ok(Math.abs(bitten.attributes.position.getX(0))<Math.abs(face.getX(0))*.7)
  update(.3)
  assert.equal(fruit.geometry,skin)
  update(2.3)
  assert.equal(fruit.geometry,bitten)
 }
 assert.equal(shapes.size,3)
})
test('both hands support the fruit, it reaches the mouth, and the reaction clears on interrupt',()=>{
 const actor=friend(new Scene(),true)
 const byName=id=>actor.root.getObjectByName(id)
 const show=(kind,age)=>{actor.animate(age,0,false);actor.snack({kind,age})}
 for(const kind of kinds){
  show(kind,.5)
  const item=byName('serving-'+kind)
  const low=item.position.y
  show(kind,1.48)
  const head=byName('portrait-head')
  const lips=new Vector3(0,-.19,.61).applyQuaternion(head.quaternion).add(head.position)
  assert.ok(item.position.y>low+.3)
  assert.ok(Math.abs(lips.distanceTo(item.position)-.18)<.03)
  for(const sign of [-1,1]){
   const hand=byName('snack-hand-'+sign)
   assert.ok((hand.position.x-item.position.x)*sign>.18)
   assert.ok(hand.position.distanceTo(item.position)<.3)
  }
  show(kind,2.23)
  assert.ok(byName('fruit-sparkles').visible)
  assert.ok(item.position.y<low+.15)
  show('cookie',.7)
  assert.equal(byName('fruit-sparkles').visible,false)
  assert.equal(item.visible,false)
  show(kind,2.23)
  actor.animate(3.4,0,false)
  actor.snack()
  assert.equal(byName('fruit-sparkles').visible,false)
 }
})
