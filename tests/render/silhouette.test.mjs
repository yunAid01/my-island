import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Box3} from 'three'
import {satchel} from '../../src/render/hud/satchel.ts'
import {walker} from '../../src/render/people/walker.ts'
import {ride} from '../../src/render/vehicles/ride.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('both satchels have a fitted flap, anchor, strap and clasp',()=>{
 for(const park of [false,true]){
  const parent=new Group()
  satchel(parent,park)
  const bounds=name=>new Box3().setFromObject(parent.getObjectByName(name),true)
  assert.ok(bounds('strap').intersectsBox(bounds('pocket')))
  assert.ok(bounds('flap').intersectsBox(bounds('pocket')))
  assert.ok(bounds('anchor').intersectsBox(bounds('flap')))
  assert.ok(bounds('clasp').intersectsBox(bounds('anchor')))
  assert.ok(bounds('clasp').max.z>bounds('flap').max.z)
 }
})

test('all rides have a pair of padded seats with separate handgrips',()=>{
 const scene=new Scene()
 assert.equal(walker(scene,'pajamas').root.userData.petName,'복슬이')
 for(const id of ids.slice(1)){
  const mount=ride(scene,id)
  mount.flap(1)
  const seats=mount.root.children.filter(c=>c.name==='seat')
  assert.equal(seats.length,2)
  for(const seat of seats){
   assert.ok(seat.getObjectByName('backrest'))
   assert.equal(seat.children.filter(c=>c.name==='grip').length,2)
  }
 }
})

import {monster} from '../../src/render/monsters/monster.ts'
test('the eighteen monster torsos differ without their crests, colours or scales',()=>{
 const shapes=new Set()
 for(const id of ids)for(const variant of [0,1]){
  const root=new Group()
  monster(root,id,variant)
  const torso=root.getObjectByName('torso')
  assert.ok(torso,id)
  shapes.add(torso.geometry.attributes.position.array.join(','))
 }
 assert.equal(shapes.size,18)
})
