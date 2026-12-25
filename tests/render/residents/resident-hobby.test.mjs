import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {conversation} from '../../../src/world/residents/dialogue/conversation.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {neighborProps} from '../../../src/render/residents/visual/neighbor-props.ts'
import {residentHobby} from '../../../src/render/residents/life/resident-hobby.ts'

test('personal hobby props stay attached, use one visible mesh, and restore the original costume accessory',()=>{
 const scene=new Scene(),spec=residents[0][0],rig=neighborModel(scene,spec)
 neighborProps(rig,spec.prop)
 const cake=rig.leftHand.children.find(o=>o.name.startsWith('accessory-'))
 assert.ok(cake&&cake.visible)
 const hobby=residentHobby(rig),meshes=[]
 for(const kind of ['photo','journal','inspect']){
  rig.animate(2,0,false)
  hobby.pose(kind,2)
  assert.equal(cake.visible,false)
  const visible=rig.rightHand.children.filter(o=>o.name.startsWith('daily-')&&o.visible)
  assert.equal(visible.length,1)
  const mesh=visible[0];meshes.push(mesh)
  assert.equal(mesh.name,'daily-'+kind)
  assert.ok(mesh.geometry.getAttribute('color'))
  assert.ok(mesh.geometry.getAttribute('position').count/3<800)
  scene.updateMatrixWorld(true)
  const bounds=new Box3().setFromObject(mesh)
  assert.ok(bounds.min.y>.6&&bounds.max.y<1.2,'prop held at chest, not floating or blocking the head')
  assert.ok(bounds.min.x<-.4,'readable beside the large portrait silhouette')
  hobby.pose(kind,2.3)
  assert.equal(rig.rightHand.children.find(o=>o.name===mesh.name),mesh)
 }
 hobby.pose('pet-talk',3)
 assert.equal(cake.visible,true)
 assert.ok(meshes.every(m=>!m.visible))
 hobby.clear();hobby.clear()
 assert.equal(rig.rightHand.rotation.y,0)
 assert.equal(cake.visible,true)
 const second=neighborModel(scene,residents[2][0]);residentHobby(second).pose('photo',1)
 assert.equal(second.rightHand.getObjectByName('daily-photo').geometry,meshes[0].geometry)
})

test('contextual stories preserve first outfit introduction and alternate with the shuffled regular deck',()=>{
 const [kang]=residents[0],talk=conversation(kang.id,()=>.1)
 assert.equal(talk(kang,'photo'),kang.lines)
 const first=talk(kang,'photo'),repeat=talk(kang,'photo')
 assert.notDeepEqual(repeat,first)
 assert.ok(first.some(s=>s.includes('사진')||s.includes('찍')))
 talk(kang)
 const next=talk(kang,'photo')
 assert.notDeepEqual(next,first)
 const outfit=residents[0][1]
 assert.equal(talk(outfit,'photo'),outfit.lines)
})
