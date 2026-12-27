import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sister} from '../../../src/world/residents/sister/day.ts'
import {sisterModel} from '../../../src/render/residents/sister/model.ts'
import {friend} from '../../../src/render/friends.ts'
import {applyAvatar} from '../../../src/render/player-avatar.ts'
import {dressPlayer} from '../../../src/render/player-clothes.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'

test('Jinju has two silver studs, a low tied bun and open cheeks in both roles',async()=>{
 await drawnReady
 const resident=sisterModel(new T.Group(),sister),actor=friend(new T.Scene(),true)
 applyAvatar(actor.root,'jinju')
 for(const head of [resident.head,actor.root.getObjectByName('play-jinju')]){
  const ear=head.getObjectByName('sister-ear'),hair=head.getObjectByName('sister-hair')
  const silver=ear.geometry.getAttribute('color'),p=ear.geometry.getAttribute('position')
  for(const side of [-1,1]){
   assert.ok(Array.from({length:p.count},(_,i)=>i).filter(i=>side*p.getX(i)>.54&&p.getZ(i)>.12&&silver.getZ(i)>silver.getX(i)).length>10)
  }
  const tie=hair.getObjectByName('jinju-tie')
  assert.ok(tie&&tie.position.x>.54&&tie.position.z<-.23)
  hair.geometry.computeBoundingBox()
  assert.ok(hair.geometry.boundingBox.min.y>-.42)
  assert.ok(hair.geometry.boundingBox.max.x>.77)
  assert.ok(hair.geometry.morphAttributes.position[0].array.some(v=>v!==0))
 }
 applyAvatar(actor.root,'jinju/bob-honey')
 assert.equal(actor.root.getObjectByName('sister-hair').visible,false)
 assert.equal(actor.root.getObjectByName('sister-ear').visible,true)
 applyAvatar(actor.root,'jinju')
 assert.equal(actor.root.getObjectByName('sister-hair').visible,true)
})

test('the side of Jinju’s cheek cannot sample a strip of face ink behind an ear',()=>{
 const {geometry}=sisterModel(new T.Group(),sister).head.getObjectByName('sister-face')
 const pos=geometry.attributes.position,uv=geometry.attributes.uv
 for(let i=0;i<pos.count;i++){
  if(Math.abs(pos.getX(i))<.46||Math.abs(pos.getZ(i))>.26)continue
  assert.ok(Math.abs(uv.getX(i)-(.5+pos.getX(i)/1.4))<.0001)
 }
})

test('Jinju keeps her black tee, yellow trousers and ochre shoes when switching avatars',async()=>{
 await drawnReady
 const npc=sisterModel(new T.Group(),sister)
 const colors=mesh=>new Set(Array.from(mesh.geometry.attributes.color.array.keys()).filter(i=>i%3===0).map(i=>new T.Color().fromBufferAttribute(mesh.geometry.attributes.color,i/3).getHex()))
 assert.ok(colors(npc.body.getObjectByName('sister-outfit')).has(0x19171d))
 assert.ok(colors(npc.root.getObjectByName('sister-leg')).has(0xffda7c))
 const leather=colors(npc.root.getObjectByName('sole-r'))
 assert.ok(leather.has(0xa27932))
 for(const park of [true,false]){
  const actor=friend(new T.Scene(),park),root=actor.root,thigh=root.getObjectByName('stride-thigh'),shin=root.getObjectByName('stride-shin')
  const cuffs=root.getObjectByName('portrait-body').children.filter(o=>Math.abs(o.position.x)===.377).map(arm=>arm.children.find(m=>m.material?.color.getHex()===0xfff6d8))
  assert.equal(cuffs.length,2)
  const jeans=thigh.material,calf=shin.material
  const wear=key=>{applyAvatar(root,key);actor.animate(.7,0,false)}
  for(const key of ['jinju','taeyoung','jinju']){
   wear(key)
   assert.ok(cuffs.every(c=>c.visible===(key!=='jinju')))
   const boots=root.getObjectsByProperty('name','jinju-player-shoe')
   assert.equal(boots.length,2)
   assert.ok(boots.every(s=>s.visible===(key==='jinju')))
   if(key==='jinju'){
    assert.equal(thigh.material.color.getHex(),sister.bottom)
    assert.equal(shin.material.color.getHex(),sister.bottom)
    assert.deepEqual(colors(boots[0]),leather)
   }
  }
  dressPlayer(root,18);wear('jinju')
  assert.equal(root.getObjectByName('jinju-player-shoe').visible,false)
  dressPlayer(root,0);wear('jinju')
  assert.equal(root.getObjectByName('jinju-player-shoe').visible,true)
  wear(undefined)
  assert.ok(cuffs.every(c=>c.visible))
  assert.equal(thigh.material,jeans);assert.equal(shin.material,calf)
  assert.ok(root.getObjectsByProperty('name','stride-boot').every(b=>b.children[0].visible))
 }
})
