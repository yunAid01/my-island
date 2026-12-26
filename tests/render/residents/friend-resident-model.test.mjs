import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {friendResidents} from '../../../src/world/residents/roster/friend-residents.ts'
import {friendResidentModel} from '../../../src/render/residents/visual/friend-resident-model.ts'

test('distinct lightweight joined friend rigs have valid bounds, named parts and natural motion',()=>{
 const scene=new T.Scene()
 for(const world of ['gang-park-park-min','hyoseon-hyerin'])for(const resident of friendResidents(world)){
  const model=friendResidentModel(scene,resident)
  assert.equal(model.root.name,'friend-resident-'+resident.id)
  assert.ok(model.root.getObjectByName('friend-face')&&model.root.getObjectByName('new-hair'),resident.id+' is a person')
  assert.ok(model.head&&model.leftHand.parent&&model.rightHand.parent)
  let count=0,triangles=0
  model.root.traverse(o=>{
   if(!o.isMesh)return
   count++
   const positions=o.geometry.getAttribute('position')
   triangles+=(o.geometry.index?.count??positions.count)/3
   assert.ok(positions.count>0)
   for(const value of positions.array)assert.ok(Number.isFinite(value))
  })
  assert.ok(count<=16, resident.id+' excessive mesh draws: '+count)
  assert.ok(triangles<12000,resident.id+' too many triangles: '+triangles)
  model.animate(0,0,false)
  model.root.updateWorldMatrix(true,true)
  const size=new T.Box3().setFromObject(model.root)
  assert.ok(size.min.y>=-.05&&size.max.y>1.55&&size.max.y<2.55,resident.id+' bounds '+JSON.stringify(size))
  for(let i=1;i<60;i++){
   model.root.position.z=i*.03;model.animate(i*.025,.75,true,true)
   model.root.traverse(o=>assert.ok(o.position.toArray().every(Number.isFinite)))
  }
  model.sit()
  assert.ok(model.body.position.y<0)
  model.lounge(true,3)
  assert.ok(model.body.position.y<-.1)
  model.root.traverse(o=>assert.ok(o.position.toArray().every(Number.isFinite)))
 }
 assert.equal(scene.children.length,10)
})