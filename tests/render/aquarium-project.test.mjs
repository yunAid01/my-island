import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {aquarium} from '../../src/render/aquarium.ts'
import {oceanGallery} from '../../src/render/aquarium-gallery.ts'
import {tankDesign} from '../../src/world/aquarium-design.ts'
import {fish} from '../../src/world/fishing.ts'

test('the upper tank and whale dome are visibly different upgrades and keep the village path clear',()=>{
 const scene=new Scene(),step=aquarium(scene,0,0,0)
 const heights=[]
 for(const level of [0,1,2]){
  step(0,fish,level)
  scene.updateMatrixWorld(true)
  const box=new Box3().setFromObject(scene,true)
  assert.ok(box.min.x> -3.32&&box.max.x<3.32&&box.min.z> -2.48&&box.max.z<2.48)
  heights.push(box.max.y)
  const school=scene.getObjectByName('aquarium-school')
  assert.equal(school.children.filter(m=>m.visible).length,8)
 }
 assert.ok(heights[1]>heights[0]+1&&heights[2]>heights[1]+1)
 const whale=scene.getObjectByName('whale-shark')
 const before=whale.geometry.getAttribute('position').array.slice()
 step(1,fish,2)
 assert.notDeepEqual(before,whale.geometry.getAttribute('position').array)
 step(2,fish,0)
 assert.ok(!scene.getObjectByName('upper-aquarium').visible)
})

test('expansion shows extra donated fish in the tunnel without replacing the spotlight',()=>{
 const room=oceanGallery()
 for(const level of [0,1,2,0]){
  room.animate(1,.57,tankDesign(null),fish,4,0,level)
  const selected=room.scene.getObjectByName('ocean-donation')
  assert.equal(selected.userData.species,fish[4].name)
  const visible=[]
  room.scene.traverseVisible(obj=>{if(obj.name==='ocean-companion')visible.push(obj.userData.species)})
  assert.equal(new Set(visible).size,level*3)
  assert.ok(!visible.includes(fish[4].name))
 }
})
