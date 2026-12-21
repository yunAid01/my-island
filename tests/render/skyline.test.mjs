import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {ids} from '../../src/world/terrain.ts'
import {ground,span,rise} from '../../src/world/journey.ts'
import {skylineSites} from '../../src/world/skyline.ts'
import {skyline} from '../../src/render/skyline.ts'

test('the eight offshore monuments use separate silhouettes, no plaza changes and bounded draws',()=>{
 const scene=new Group(),forms=new Set()
 scene.scale.set(span,rise,span)
 for(const id of ids){
  scene.clear()
  const frame=skyline(scene,id)
  if(id==='home'){
   assert.equal(scene.children.length,0)
   continue
  }
  const site=skylineSites[id]
  assert.ok(scene.getObjectByName(site.name))
  for(const seed of [0,7,38,99])assert.equal(ground(id,seed,site.x,site.z),null)
  frame(1)
  const bounds=new Box3().setFromObject(scene,true)
  assert.ok(bounds.max.y>32&&bounds.max.y<53,id+' '+bounds.max.y)
  assert.ok(bounds.max.z<-73)
  let count=0,triangles=0
  scene.traverse(m=>{
   if(!m.isMesh)return
   count++
   assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
   triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
  })
  forms.add(triangles)
  assert.ok(count<=4&&triangles<12000,id+' '+triangles)
 }
 assert.equal(forms.size,8)
})
