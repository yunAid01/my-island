import test from 'node:test'
import assert from 'node:assert/strict'
import {oceanGallery} from '../../src/render/fishing/aquarium/aquarium-gallery.ts'
import {tankDesign} from '../../src/world/fishing/aquarium/aquarium-design.ts'
import {fish} from '../../src/world/fishing/catalog/fishing.ts'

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
