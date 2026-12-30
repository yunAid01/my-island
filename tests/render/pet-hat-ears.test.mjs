import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {petModel,openSewingRoom} from '../../src/render/pets/pet-model.ts'
import {siruModel} from '../../src/render/residents/visual/siru.ts'
import {sewPetSuit} from '../../src/render/pets/pet-sewing.ts'
import {petClothes} from '../../src/world/pets/pet-clothes.ts'
openSewingRoom(sewPetSuit)

const visibleEars=pet=>pet.root.getObjectsByProperty('name','pet-ear').filter(o=>o.visible)
const open=new Set(['headband','tiara','crown','leafcrown','ayam','jokduri'])

test('short upright ears tuck under continuous caps while floppy ears and open crowns retain their ears',()=>{
 for(const id of ['boksul','park','plaza','curl','tiger','wawa']){
  const pet=petModel(new Scene(),id),tucks=id==='tiger'||id==='wawa'
  const face=pet.root.getObjectByName('portrait')
  assert.equal(visibleEars(pet).length,2,id+' bare')
  for(let i=0;i<petClothes.length;i++){
   if(!petClothes[i])continue
   pet.dress('shop-'+i)
   assert.equal(visibleEars(pet).length,tucks&&!open.has(petClothes[i].hat.split(' ')[0])?0:2,id+' '+i)
   pet.move(.2,.03,.03)
   assert.equal(face.visible,true)
  }
  pet.dress('shop-1');pet.dress('bunny')
  assert.equal(visibleEars(pet).length,0,id+' costume ears replace the originals')
  assert.equal(pet.root.getObjectsByProperty('name','bunny-ear').length,2)
  pet.dress('base');assert.equal(visibleEars(pet).length,2)
 }
})
test('Siru swaps only his clipped-ear sculpt, keeps face and eyes, and shares cached versions between wearers',()=>{
 const a=siruModel(new Scene()),b=siruModel(new Scene())
 const face=pet=>pet.root.getObjectByName('siru-face')
 const original=face(a).geometry,eyes=a.root.getObjectByName('siru-eyes')
 a.dress('shop-1');const tucked=face(a).geometry
 assert.notEqual(tucked,original)
 original.computeBoundingBox();tucked.computeBoundingBox()
 assert.ok(tucked.boundingBox.max.y<original.boundingBox.max.y-.03)
 assert.ok(tucked.boundingBox.max.z>=original.boundingBox.max.z-.02,'muzzle remains intact')
 assert.equal(a.root.getObjectByName('siru-eyes'),eyes)
 assert.equal(face(b).geometry,original)
 for(let i=0;i<petClothes.length;i++){
  if(!petClothes[i])continue
  a.dress('shop-'+i)
  assert.equal(face(a).geometry,open.has(petClothes[i].hat.split(' ')[0])?original:tucked)
 }
 b.dress('shop-1');assert.equal(face(b).geometry,tucked)
 a.dress('base');assert.equal(face(a).geometry,original)
 assert.equal(face(b).geometry,tucked)
})
