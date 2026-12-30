import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {guestStyle} from '../../src/render/people/guest-style.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
import {avatars} from '../../src/world/wardrobe/avatar.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {avatarRoster} from '../../src/render/hud/avatar-picker.ts'
await drawnReady

test('each guest appears once with the correct name, the native player keeps their own face',()=>{
 for(const role of [0,1,2,3]){
  const roster=avatarRoster(role)
  assert.equal(roster.length,role<2?avatars.length+1:avatars.length)
  assert.deepEqual(roster.filter(c=>c.id!=='default').map(c=>c.id).toSorted(),avatars.toSorted())
  assert.equal(new Set(roster.map(c=>c.name)).size,roster.length)
  assert.deepEqual(roster.filter(c=>c.group==='친구들'&&c.id!=='default').map(c=>[c.id,c.name]),[['hyoseon','효선'],['hyerin','혜린'],['kyungmin','경민'],['seoyoung','서영'],['subin','수빈']])
  assert.deepEqual(roster.filter(c=>c.group==='꾸익섬 식구').map(c=>c.name),['진주','박사장','서여사','쭌사장','태영','범진','서연'])
  assert.equal(roster.find(c=>c.key==='default').id,role===2?'hyoseon':role===3?'hyerin':'default')
 }
})

test('an avatar is a public choice, not another save slot or untrusted asset path',()=>{
 const base={role:2,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 for(const avatar of avatars)assert.equal(readPose(publicPose({...base,avatar}),0).avatar,avatar)
 for(const avatar of ['other','<script/>','',0,[],null]) {
  assert.equal(readPose({...base,avatar},0),null)
  assert.equal(publicPose({...base,avatar}).avatar,undefined)
 }
})
test('every playable face replaces and restores the original, with outfits and guest styles',()=>{
 for(const role of [0,1,2,3]){
  const actor=friend(new Scene(),role%2===1)
  if(role>=2)guestStyle(actor.root,role)
  const face=actor.root.getObjectByName('face'),base=actor.root.getObjectByName('home-outfit')
  const dress=(avatar,index=0)=>{applyAvatar(actor.root,avatar);dressPlayer(actor.root,index);actor.animate(.44,0,false)}
  for(const key of avatars){
   dress(key)
   assert.ok(!face.visible&&!base.visible)
   assert.ok(actor.root.getObjectByName('play-'+key).visible)
   assert.ok(actor.root.getObjectByName('play-shirt-'+key).visible)
   dress(key,3)
   assert.ok(!actor.root.getObjectByName('play-shirt-'+key).visible)
   assert.ok(actor.root.getObjectByName('boutique-coat').visible)
   dress('default')
   assert.ok(face.visible&&base.visible)
   assert.equal(actor.root.getObjectByName('play-'+key),undefined)
  }
 }
})

test('park visitors are public only in the transit zone and cannot inject an invalid flag',()=>{
 const visit={role:3,zone:'travel',park:true,avatar:'hyoseon',seed:0,x:1,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 assert.equal(readPose(publicPose(visit),1).park,true)
 assert.equal(readPose({...visit,park:'true'},1),null)
 assert.equal(readPose({...visit,zone:'home'},0),null)
 assert.equal(publicPose({...visit,zone:'home'}).park,undefined)
})

test('the barber replaces or dyes only the hair, and the drawn character comes back whole',()=>{
 for(const role of [0,1,2,3]){
  const actor=friend(new Scene(),role%2===1),head=actor.root.getObjectByName('portrait-head')
  if(role>=2)guestStyle(actor.root,role)
  const face=actor.root.getObjectByName('face'),shirt=actor.root.getObjectByName('home-outfit')
  const drawn=()=>head.children.filter(o=>['part','bangs','portrait-knot','guest-headwear'].includes(o.name))
  const crown=drawn().find(o=>o.name==='part'||o.name==='bangs'),ink=crown.material
  const show=word=>{applyAvatar(actor.root,word);actor.animate(.4,0,false)}
  show('/bob-honey')
  assert.ok(head.getObjectByName('neighbor-hair')&&face.visible&&shirt.visible,'own face and clothes under a new cut')
  assert.ok(drawn().every(o=>!o.visible))
  show('/own-mint')
  assert.equal(head.getObjectByName('neighbor-hair'),undefined)
  assert.ok(crown.visible);assert.equal(crown.material.color.getHex(),0x6fbfa6)
  show('hyerin/braid-cherry')
  assert.ok(head.getObjectByName('play-hyerin')&&!face.visible)
  show(undefined)
  assert.ok(face.visible&&drawn().every(o=>o.visible));assert.equal(crown.material,ink,'the original ink is restored')
  for(const style of ['short','bob','long','bangs','curl','bun','pony','braid'])show('/'+style+'-ink')
  show('/short-ink');assert.equal(head.children.filter(o=>o.name==='play-hair').length,1)
 }
})
