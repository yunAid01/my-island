import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {applyAvatar} from '../../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
import {clubModel} from '../../../src/render/residents/club/model.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {mainLook} from '../../../src/world/residents/roster/neighbors.ts'
import {dressPlayer} from '../../../src/render/player-clothes.ts'
const resident=id=>id==='seoyoung'?neighborModel(new T.Group(),mainLook(id)):clubModel(new T.Group(),id)
const palette=mesh=>{const c=mesh.geometry.attributes.color;return new Set(Array.from({length:c.count},(_,i)=>new T.Color().fromBufferAttribute(c,i).getHex()))}

test('individual straps and soles stay with all three players through a costume change',async()=>{
 await drawnReady
 const actor=friend(new T.Scene(),false),root=actor.root
 const seen=[]
 for(const [id,name] of [['taeyoung','tae-player-sandal'],['beomjin','beomjin-trainer'],['seoyoung','seoyoung-flat']]){
  const npc=resident(id),shoe=npc.root.getObjectByName('sole-l')
  assert.ok(palette(shoe).size>=5,id+' sole, upper and trim')
  applyAvatar(root,id);actor.animate(2,0,false)
  assert.ok(seen.every(m=>!m.visible))
  const pair=root.getObjectsByProperty('name',name)
  assert.equal(pair.length,2)
  for(const m of pair){
   assert.ok(m.visible);assert.deepEqual(palette(m),palette(shoe))
   assert.equal(m.geometry.boundingBox.min.y,0)
  }
  seen.push(...pair)
  dressPlayer(root,18);actor.animate(2.1,0,false)
  assert.ok(seen.every(m=>!m.visible))
  dressPlayer(root,0);actor.animate(2.2,0,false)
  assert.ok(pair.every(m=>m.visible))
 }
})

test('Beomjin has framed gradient lenses and two continuous arms reaching his temples',()=>{
 const m=resident('beomjin'),frame=m.head.getObjectByName('club-shades')
 const glass=frame.getObjectByName('beomjin-lenses'),rim=frame.getObjectByName('beomjin-rims')
 assert.ok(glass&&rim)
 assert.ok(palette(glass).size>=6&&palette(rim).size>=3)
 const bounds=new T.Box3().setFromObject(rim)
 assert.ok(bounds.min.z<.08&&bounds.max.z>.5)
 assert.ok(frame.children.length<=3)
 const full=actor=>actor.head.getObjectByName('club-hair').geometry
 for(const id of ['taeyoung','beomjin']){
  const cap=full(resident(id))
  assert.equal(cap.attributes.position.count,cap.attributes.uv.count)
  assert.ok(cap.attributes.normal.array.every(Number.isFinite))
  const shirt=resident(id).body.getObjectByName('folk-outfit')
  assert.ok(palette(shirt).size>5)
 }
})

test('Beomjin wears a sleeveless running vest without the base knit pattern on bare arms',async()=>{
 await drawnReady
 const player=friend(new T.Scene(),false),root=player.root
 const arms=root.getObjectsByProperty('name','portrait-cuff').map(cuff=>cuff.parent.children.find(o=>o.material?.userData.animatedSleeve))
 const cloth=arms.map(m=>m.material)
 applyAvatar(root,'beomjin');player.animate(.5,0,false)
 for(const arm of arms){
  assert.equal(arm.material.color.getHex(),0xffe7b8)
  assert.equal(arm.material.map,null)
  assert.ok(arm.scale.x<.9)
 }
 applyAvatar(root,'taeyoung');player.animate(.58,0,false)
 arms.forEach((arm,i)=>{assert.equal(arm.material,cloth[i]);assert.equal(arm.scale.x,1)})
})

test('Tae shares Beomjin’s exact skin tone down to the toes without tinting other seats or haircuts',async()=>{
 const {taeSkin,taeSheet}=await import('../../../src/render/residents/club/taeyoung.ts')
 const {clubSheets}=await import('../../../src/render/residents/club/ink.ts')
 assert.equal(taeSkin,clubSheets.beomjin.tone)
 assert.equal(taeSheet.skin,clubSheets.beomjin.skin)
 assert.equal(taeSheet.skin,'#'+taeSkin.toString(16))
 const npc=resident('taeyoung')
 for(const name of ['club-ears','folk-sleeve','folk-leg','sole-l'])assert.ok(palette(npc.root.getObjectByName(name)).has(taeSkin),name)
 await drawnReady
 const actor=friend(new T.Scene(),true),other=friend(new T.Scene(),true)
 const hands=root=>root.getObjectByName('portrait-body').children.flatMap(a=>a.children.filter(m=>m.geometry?.name.startsWith('player-hand-')))
 const pair=hands(actor.root),old=pair[0].material
 assert.equal(pair.length,4) // standing and riding
 for(const key of ['taeyoung','taeyoung/bob-honey','taeyoung/own-mint']){
  applyAvatar(actor.root,key);actor.animate(.31,0,false)
  for(const m of pair)assert.equal(m.material.color.getHex(),taeSkin)
  assert.ok(palette(actor.root.getObjectByName('club-ears')).has(taeSkin))
  assert.equal(hands(other.root)[0].material,old)
 }
 applyAvatar(actor.root,undefined);actor.animate(.3,0,false)
 assert.equal(pair[0].material,old)
})

test('Seoyoung shares her woven green check dress, topknot and crown, with room for a hat',async()=>{
 await drawnReady
 const actor=friend(new T.Scene(),true),root=actor.root,npc=resident('seoyoung')
 applyAvatar(root,'seoyoung');actor.animate(.62,0,false)
 const a=root.getObjectByName('neighbor-outfit'),b=npc.body.getObjectByName('neighbor-outfit')
 assert.equal(mainLook('seoyoung').name,'서영')
 assert.ok(a&&b&&a.material===b.material)
 assert.deepEqual(a.geometry.attributes.position.array,b.geometry.attributes.position.array)
 assert.ok(a.material.map.image.width>=192)
 const knot=root.getObjectByName('neighbor-hair')
 knot.geometry.computeBoundingBox()
 assert.ok(knot.geometry.boundingBox.max.y>.9)
 const crown=root.getObjectByName('seoyoung-crown')
 assert.ok(crown?.visible)
 dressPlayer(root,18);actor.animate(.71,0,false)
 assert.ok(!crown.visible)
 dressPlayer(root,0);actor.animate(.82,0,false)
 assert.ok(crown.visible)
})
