import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {outfit} from '../../src/render/wardrobe/outfit.ts'
import {avatars} from '../../src/world/wardrobe/avatar.ts'
import {clothes} from '../../src/world/wardrobe/player-clothes.ts'
import {syncPlayerClothes} from '../../src/render/player-clothes.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {petModel,openSewingRoom} from '../../src/render/pets/pet-model.ts'
import {siruModel} from '../../src/render/residents/visual/siru.ts'
import {sewPetSuit} from '../../src/render/pets/pet-sewing.ts'
import {petClothes} from '../../src/world/pets/pet-clothes.ts'
await drawnReady

function skullBounds(head,face){
 face.updateWorldMatrix(true,false)
 const matrix=head.matrixWorld.clone().invert().multiply(face.matrixWorld)
 face.geometry.computeBoundingBox()
 return face.geometry.boundingBox.clone().applyMatrix4(matrix)
}

test('every selected face receives its own hat fit, including the same hat on switching faces',()=>{
 const actor=friend(new Scene(),false),head=actor.root.getObjectByName('portrait-head')
 dressPlayer(actor.root,2)
 const hat=head.getObjectByName('boutique-hat'),native=skullBounds(head,head.getObjectByName('face'))
 const travel=outfit(actor.root,'ice',0);travel.visible=false
 const travelHat=head.getObjectByName('travel-hat')
 const unit=native.getSize(new Vector3())
 for(const id of avatars){
  applyAvatar(actor.root,id)
  dressPlayer(actor.root,2);actor.animate(0,0,false)
  let face
  head.getObjectByName('play-'+id).traverse(m=>{if(m.isMesh&&m.name.endsWith('-face'))face=m})
  const box=skullBounds(head,face)
  const expected=box.getSize(new Vector3()).divide(unit)
  for(const a of ['x','y','z'])assert.ok(Math.abs(expected[a]-hat.scale[a])<1e-6,id+' axis '+a)
  travel.visible=true;actor.animate(.1,0,false)
  for(const a of ['x','y','z'])assert.ok(Math.abs(travelHat.scale[a]-hat.scale[a])<1e-6,id+' travel '+a)
  travel.visible=false
 }
 applyAvatar(actor.root);actor.animate(.2,0,false)
 assert.deepEqual(hat.scale.toArray(),[1,1,1])
 assert.deepEqual(hat.position.toArray(),[0,0,0])
})

test('shop garments lift their collar near the shoulders but do not drag on the ground, for every pet',()=>{
 openSewingRoom(sewPetSuit)
 for(const id of ['boksul','park','plaza','curl','tiger','wawa','dragon','siru']){
  const actor=id==='siru'?siruModel(new Scene()):petModel(new Scene(),id)
  const body=id==='siru'?actor.root.getObjectByName('siru-belly').parent:actor.rig.body
  for(let i=0;i<petClothes.length;i++){
   if(!petClothes[i])continue
   actor.dress('shop-'+i)
   const coat=body.getObjectByName('pet-coat'),mount=coat.parent
   const collar=.85*mount.scale.y+mount.position.y
   assert.ok(Math.abs(collar-(id==='siru'?.84:id==='dragon'?.26:.25))<1e-6,id+' collar '+i+' '+collar)
   const bounds=new Box3().setFromObject(coat)
   assert.ok(bounds.min.y>-.04,id+' hem '+i+' '+bounds.min.y)
  }
  actor.dress('base')
  assert.equal(body.getObjectByName('pet-coat'),undefined)
 }
})

test('the fur hood stays off beneath replacement hats but is restored on switching clothes or hair',()=>{
 const actor=friend(new Scene(),false),head=actor.root.getObjectByName('portrait-head')
 applyAvatar(actor.root,'ice-2');actor.animate(.5,0,false)
 const hair=head.getObjectByName('folk-hair'),underlay=head.getObjectByName('avatar-hood-underlay')
 assert.ok(hair.visible&&!underlay.visible)
 dressPlayer(actor.root,2);actor.animate(.5,0,false)
 assert.ok(!hair.visible&&underlay.visible)
 dressPlayer(actor.root,2,0);actor.animate(.5,0,false)
 assert.ok(hair.visible&&!underlay.visible,'coat-only accessory switch')
 dressPlayer(actor.root,2);actor.animate(.5,0,false)
 applyAvatar(actor.root,'ice-2/bob-honey');actor.animate(.5,0,false)
 assert.ok(!underlay.visible&&head.getObjectByName('play-hair'))
 applyAvatar(actor.root,'ice-2');actor.animate(.5,0,false)
 assert.ok(!hair.visible&&underlay.visible)
 applyAvatar(actor.root,'hyoseon');actor.animate(.5,0,false)
 assert.ok(hair.visible&&!underlay.visible)
})

test('the seven pups share cuts without losing their individual body/head shape in classic and shop looks',()=>{
 const ids=['boksul','park','plaza','curl','tiger','wawa','dragon']
 const models=ids.map(id=>petModel(new Scene(),id))
 for(const look of ['sheep','bunny','acorn','star']){
  for(const m of models){m.dress(look);m.move(.45,.045,.03)}
  const hoodName=look==='sheep'?'wool-hood':look+'-hood'
  const base=models[0].root.getObjectByName(hoodName)
  const curl=models[3].root.getObjectByName(hoodName)
  const wawa=models[5].root.getObjectByName(hoodName)
  assert.equal(curl.geometry,base.geometry)
  assert.ok(curl.scale.y>base.scale.y)
  assert.ok(wawa.scale.y<base.scale.y)
 }
 for(const m of models)m.dress('shop-1')
 const hat=id=>models[ids.indexOf(id)].root.getObjectByName('pet-hat').parent
 assert.ok(hat('curl').scale.y>hat('boksul').scale.y)
 assert.ok(hat('wawa').scale.y<hat('boksul').scale.y)
 for(const m of models)m.dress('base')
})

test('every boutique set uses its fitted skull transform across the complete avatar roster',()=>{
 const actor=friend(new Scene(),false),head=actor.root.getObjectByName('portrait-head')
 const size=skullBounds(head,head.getObjectByName('face')).getSize(new Vector3())
 const expected=new Map()
 for(const id of avatars){
  applyAvatar(actor.root,id)
  let face
  head.getObjectByName('play-'+id).traverse(m=>{if(m.isMesh&&m.name.endsWith('-face'))face=m})
  expected.set(id,skullBounds(head,face).getSize(new Vector3()).divide(size))
 }
 for(let i=1;i<119;i++){
  for(const id of avatars){
   applyAvatar(actor.root,id);dressPlayer(actor.root,i);syncPlayerClothes(actor.root,false)
   const hat=head.getObjectByName('boutique-hat')
   assert.ok(hat.visible&&hat.scale.distanceTo(expected.get(id))<1e-6,clothes[i].id+' '+id)
  }
 }
})

test('Jinju little ear no longer pokes through the snow earmuff, but normal hats retain it',()=>{
 const actor=friend(new Scene(),false)
 applyAvatar(actor.root,'jinju')
 const ear=actor.root.getObjectByName('sister-ear'),face=actor.root.getObjectByName('sister-face')
 dressPlayer(actor.root,4);actor.animate(.1,0,false)
 assert.ok(!ear.visible&&face.visible)
 dressPlayer(actor.root,2);actor.animate(.1,0,false)
 assert.ok(ear.visible&&face.visible)
 const travel=outfit(actor.root,'ice',0);actor.animate(.1,0,false)
 assert.ok(!ear.visible&&face.visible)
 travel.visible=false;actor.animate(.1,0,false)
 assert.ok(ear.visible&&face.visible)
})
