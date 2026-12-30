import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clubModel,members} from '../../../src/render/residents/club/model.ts'
import {taeBuild,taeGreen,taeShorts,taeSkin,taeHair} from '../../../src/render/residents/club/taeyoung.ts'
import {friend} from '../../../src/render/people/friends.ts'
import {applyAvatar} from '../../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
import {dressPlayer} from '../../../src/render/player-clothes.ts'
import {validAvatar} from '../../../src/world/wardrobe/avatar.ts'
import {runningJacket} from '../../../src/render/residents/club/running-jacket.ts'
const colorSet=mesh=>Array.from({length:mesh.geometry.getAttribute('color').count},(_,i)=>new T.Color().fromBufferAttribute(mesh.geometry.getAttribute('color'),i).getHex())
test('revised Tae is still the native animated resident, with the original drawing palette and rounded rear',()=>{
 assert.equal(validAvatar('taeyoung'),true);assert.equal(members.taeyoung.build,taeBuild);assert.equal(taeBuild.legs,'shorts')
 const actor=clubModel(new T.Group(),'taeyoung'),head=actor.head
 assert.equal(head.getObjectByName('club-hair').material.color.getHex(),taeHair)
 const shirt=actor.body.getObjectByName('folk-outfit'),colors=colorSet(shirt)
 assert.ok(colors.includes(taeGreen));assert.ok(colors.includes(taeShorts));assert.equal(actor.body.getObjectByName('club-letters'),undefined)
 const face=head.getObjectByName('club-face');face.geometry.computeBoundingBox();assert.ok(face.geometry.boundingBox.min.z<-.58)
 for(const name of ['sole-l','sole-r']){const shoe=actor.root.getObjectByName(name);assert.ok(colorSet(shoe).includes(taeSkin));assert.equal(shoe.geometry.boundingBox.min.y,0)}
 actor.animate(.3,1,false);runningJacket(actor,'taeyoung',true);assert.ok(actor.body.getObjectByName('dkrc-running-jacket').visible)
 runningJacket(actor,'taeyoung',false);assert.ok(shirt.visible)
})
test('selectable Tae uses the same head and torso, but reversible original sandal/shorts layers do not affect purchased clothes or other avatars',async()=>{
 await drawnReady
 const player=friend(new T.Scene(),false),root=player.root,original=root.getObjectByName('stride-thigh').material
 applyAvatar(root,'taeyoung');player.animate(.9,0,false)
 assert.ok(root.getObjectByName('play-taeyoung'));assert.equal(root.getObjectsByProperty('name','tae-player-sandal').length,2)
 assert.ok(root.getObjectsByProperty('name','tae-player-sandal').every(m=>m.visible));assert.equal(root.getObjectByName('stride-thigh').material.color.getHex(),taeShorts)
 dressPlayer(root,18);player.animate(1,0,false);assert.ok(root.getObjectsByProperty('name','tae-player-sandal').every(m=>!m.visible))
 assert.equal(root.getObjectByName('stride-thigh').material,original);assert.ok(root.getObjectByName('boutique-boot').visible)
 dressPlayer(root,0);player.animate(2,0,false);assert.ok(root.getObjectByName('tae-player-sandal').visible)
 applyAvatar(root,'seoyeon');player.animate(3,0,false);assert.equal(root.getObjectByName('stride-thigh').material,original);assert.ok(root.getObjectsByProperty('name','tae-player-sandal').every(m=>!m.visible))
})
