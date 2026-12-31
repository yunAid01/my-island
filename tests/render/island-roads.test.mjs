import {spanFor,trailExtent} from '../../src/world/land/scale.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {islandPaths} from '../../src/world/land/island-paths.ts'
import {trailTexture,waymarks} from '../../src/render/land/island-roads.ts'
import {surface} from '../../src/render/parts/surface.ts'
import * as T from 'three'

test('paving follows actual access routes and is freed when returning to the home island',()=>{
 for(const id of ['sky','lava','ice']){
  const mask=trailTexture(id,0),root=new T.Group()
  const {data,width,height}=mask.image,step=data.length/(width*height)
  for(const {goal} of islandPaths(id,0).stops){
   const i=Math.floor(width*(goal.x/trailExtent+.5)),j=Math.floor(width*(goal.z/trailExtent+.5))
   assert.ok(data[(i+j*width)*step]>170)
  }
  assert.equal(data[0],0)
  waymarks(root,id,0)
  assert.ok(root.getObjectByName('trail-lanterns').children.length)
  let freed=false
  mask.addEventListener('dispose',()=>freed=true)
  surface(id,mask).mat.dispose()
  assert.ok(freed)
 }
})

test('the quiet map layer keeps each cottage identifiable and both layers navigate to the port and bank',async()=>{
 const {expeditionGuides,guideLabels}=await import('../../src/render/isle-map.ts')
 for(const id of ['amazon','sky','desert','ice','deep','squirrel','moon','lava']){
  const town=expeditionGuides(id,0,true),base=expeditionGuides(id,0,false)
  assert.deepEqual(town.map(g=>g.key),['resident0','resident1','resident2','resident3','angler','port'])
  assert.deepEqual(base.map(g=>g.key),['house','plot','arena','angler','landmark','forge',...id==='amazon'?['raft0','raft1']:[],'port'])
  for(const guides of [town,base]){
   assert.equal(guideLabels(id,guides,[]).length,guides.length)
   for(const g of guides)assert.ok(islandPaths(id,0).near(g.goal.x,g.goal.z,.01))
  }
 }
})

test('decorative pearl domes leave the deep village walking lanes and doorsteps unobstructed',async()=>{
 const {reef}=await import('../../src/render/sea/reef.ts')
 const span=spanFor('deep')
 const roads=islandPaths('deep',0),root=new T.Group()
 reef(root,0)
 const domes=root.children.filter(g=>g.isGroup&&g.children.some(m=>m.material?.isMeshPhongMaterial))
 assert.ok(domes.length>0)
 for(const dome of domes){
  assert.ok(!roads.near(dome.position.x*span,dome.position.z*span,dome.scale.x*span+1.65))
 }
})

test('road paint fades before reaching wet or steep ground, while deep village keeps its elevation rule',()=>{
 for(const id of ['home','lava','sky','deep']){
  const mask=new T.DataTexture(new Uint8Array(4),1,1)
  const {mat}=surface(id,mask)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <emissivemap_fragment>'}
  mat.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/roadSlope=1\.-smoothstep\(\.32,\.72,landSlope\)/)
  assert.match(shader.fragmentShader,/coverage\*=roadGround/)
  if(id==='deep')assert.match(shader.fragmentShader,/float roadDry=1\./)
  else assert.match(shader.fragmentShader,/float roadDry=smoothstep/)
  mat.dispose()
 }
})
