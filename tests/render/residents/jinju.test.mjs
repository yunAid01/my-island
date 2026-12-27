import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sister} from '../../../src/world/residents/sister/day.ts'
import {sisterModel} from '../../../src/render/residents/sister/model.ts'
import {friend} from '../../../src/render/friends.ts'
import {applyAvatar} from '../../../src/render/player-avatar.ts'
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
