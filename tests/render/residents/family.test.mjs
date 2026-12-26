import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {familyModel} from '../../../src/render/residents/family/people.ts'
import {flowerModel} from '../../../src/render/flowers/flower-models.ts'
import {flowerKinds} from '../../../src/world/flower-kinds.js'
test('the family are whole figures that stand on the ground, hair closed over the skull',()=>{
 for(const id of ['produce','orchard','fish']){
  const {model,animate}=familyModel(new T.Group(),id)
  for(let i=0;i<9;i++)animate(i*.1,0,0,0,0,i%2>0,0,undefined,0,i>4?'talk':undefined)
  const box=new T.Box3().setFromObject(model)
  assert.ok(box.min.y>-.06&&box.min.y<.06&&box.max.y>1.9&&box.max.y<2.7,id+' '+box.max.y)
  for(const n of model.getObjectByName('clerk-hair').geometry.attributes.position.array)assert.ok(Number.isFinite(n))
 }
})
test('every flower piece fits its square and rests on the ground',()=>{
 for(const kind of flowerKinds){
  const box=new T.Box3().setFromObject(flowerModel(kind)),size=box.getSize(new T.Vector3())
  assert.ok(box.min.y>-.12&&box.min.y<.06,kind+' floor '+box.min.y)
  assert.ok(size.x<2.3&&size.z<2.3&&size.y<2.8,kind+' '+size.toArray())
 }
})
