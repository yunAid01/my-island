import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {familyModel} from '../../../src/render/residents/family/people.ts'
import {flowerModel} from '../../../src/render/flowers/flower-models.ts'
import {flowerKinds} from '../../../src/world/nature/flower-kinds.js'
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

test('family tailoring keeps merchandise unscaled and equips the same garments for selectable portraits',async()=>{
 const {drawnLook}=await import('../../../src/render/avatar/drawn.ts')
 for(const [id,key] of [['produce','park'],['orchard','seo'],['fish','jjun']]){
  const live=familyModel(new T.Group(),id),clean=familyModel(new T.Group(),id,false)
  const prop=live.model.getObjectByName('clerk-prop')
  assert.ok(prop.geometry.attributes.position.count>0)
  assert.deepEqual(prop.scale.toArray(),[1,1,1])
  assert.equal(clean.model.getObjectByName('clerk-prop'),undefined)
  const garment=live.model.getObjectByName('folk-outfit'),plain=clean.model.getObjectByName('folk-outfit')
  assert.deepEqual(garment.scale.toArray(),[1.42,1,1.36])
  assert.deepEqual(garment.scale.toArray(),plain.scale.toArray())
  live.animate(0,0,0,0,0,false);live.model.updateMatrixWorld(true)
  for(const name of ['sole-l','sole-r']){
   const shoe=live.model.getObjectByName(name),box=new T.Box3().setFromObject(shoe)
   assert.ok(box.getSize(new T.Vector3()).x>.24&&Math.abs(box.min.y)<.025)
  }
  const portrait=drawnLook(key)
  assert.deepEqual(portrait.shirt.scale.toArray(),[1,1,1])
  assert.ok(portrait.shirt.children.some(part=>part.name==='folk-outfit'&&part.scale.x===1.42))
  assert.equal(portrait.shirt.getObjectByName('clerk-prop'),undefined)
 }
})
