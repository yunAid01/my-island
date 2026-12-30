import test from 'node:test'
import assert from 'node:assert/strict'
import {tankDesign,tankKey,cycleDesign,choices} from '../../../src/world/fishing/aquarium/aquarium-design.ts'
import {oceanGallery} from '../../../src/render/fishing/aquarium/aquarium-gallery.ts'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'

test('each aquarium owner keeps independent, bounded decor choices even after a malformed restore',()=>{
 const defaults=tankDesign(null)
 const table=new Map()
 assert.notEqual(tankKey(0),tankKey(1))
 for(const field of Object.keys(choices)){
  let design=cycleDesign(defaults,field)
  table.set(tankKey(0),JSON.stringify(design))
  assert.deepEqual(tankDesign(table.get(tankKey(0))),design)
  assert.deepEqual(tankDesign(table.get(tankKey(1))),defaults)
  assert.notEqual(design[field],defaults[field])
  for(let i=1;i<choices[field].length;i++)design=cycleDesign(design,field)
  assert.deepEqual(design,defaults)
 }
 for(const bad of [null,'{','false','{"light":3,"decor":-1,"garden":"2","place":0.5}'])
  assert.deepEqual(tankDesign(bad),defaults)
})

test('the public shoal is separate from donations and revisiting reuses fish models',()=>{
 const g=oceanGallery(),design=tankDesign(null)
 const frame=(t,stock)=>g.animate(t,390/844,design,stock,0)
 frame(0,[])
 const school=g.scene.getObjectByName('ocean-shoal')
 assert.ok(school.count>=12)
 const gift=g.scene.getObjectByName('ocean-donation')
 assert.ok(!gift.visible)
 const before=school.instanceMatrix.array.slice()
 frame(1,[fish[0]])
 const skin=gift.getObjectByName('specimen-skin')
 assert.ok(gift.visible&&skin)
 assert.notDeepEqual(school.instanceMatrix.array,before)
 frame(2,[])
 assert.ok(!gift.visible)
 frame(12,[fish[0]])
 assert.equal(gift.getObjectByName('specimen-skin'),skin)
 for(let i=0;i<3;i++){
  g.animate(i,2.2,{light:i,decor:i,garden:i,place:i},fish,0)
  const visible=g.scene.getObjectByName('ocean-decor').children.filter(m=>m.visible)
  assert.equal(visible.length,1)
  g.scene.updateMatrixWorld(true)
  g.scene.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
 }
})

test('public shoals share animated fish skins and each donated species is shown by name',()=>{
 const g=oceanGallery(),design=tankDesign(null)
 g.animate(0,1.6,design,[],0)
 const school=g.scene.getObjectByName('ocean-shoal')
 assert.ok(school.isInstancedMesh&&school.geometry.getAttribute('normal'))
 assert.ok(school.geometry.getAttribute('position').count>=100)
 const before=school.geometry.getAttribute('position').array.slice()
 g.animate(.29,1.6,design,[],0)
 assert.notDeepEqual(school.geometry.getAttribute('position').array,before)
 const selected=g.scene.getObjectByName('ocean-donation')
 for(const i of [2,14,41,83,107]){
  g.animate(4,390/844,design,fish,i)
  assert.equal(selected.userData.species,fish[i].name)
  let active=0
  selected.traverseVisible(m=>{if(m.name==='specimen-skin')active++})
  assert.equal(active,1)
 }
})
