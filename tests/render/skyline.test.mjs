import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {ground,span,rise} from '../../src/world/travel/journey.ts'
import {skylineBlocked,skylineSite} from '../../src/world/sky/skyline.ts'
import {skyline} from '../../src/render/sky/skyline.ts'
import {mapGuides} from '../../src/render/isle-map.ts'
import {autoWalk} from '../../src/render/hud/autowalk.ts'

test('each landmark sits on its map marker with an embedded base and a distinct, animated silhouette',()=>{
 const scene=new Group(),forms=new Set()
 scene.scale.set(span,rise,span)
 skyline(scene,'home',0)(0)
 assert.equal(scene.children.length,0)
 for(const id of ids.slice(1))for(const seed of [0,7,38,99]){
  scene.clear()
  const frame=skyline(scene,id,seed)
  const site=skylineSite(id,seed)
  const marker=mapGuides(id,seed).find(g=>g.key==='landmark')
  assert.deepEqual(marker.goal,site.goal)
  assert.equal(marker.label,site.name)
  const base=scene.getObjectByName(site.name)
  assert.ok(base,id)
  const actual=base.getWorldPosition(new Vector3())
  assert.ok(actual.distanceTo(new Vector3(marker.marker.x,site.y,marker.marker.z))<.001)
  frame(1)
  base.updateMatrixWorld(true)
  const bounds=new Box3().setFromObject(base,true)
  assert.ok(bounds.max.y>site.y+8&&bounds.max.y<site.y+17,id+' '+bounds.max.y)
  assert.ok(bounds.min.y<ground(id,seed,site.x,site.z))
  let count=0,triangles=0
  scene.traverse(m=>{
   if(!m.isMesh)return
   count++
   assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
   triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
  })
  if(!seed)forms.add(triangles)
  assert.ok(count<=4&&triangles<20000,id+' '+triangles)
 }
 assert.equal(forms.size,8)
})

test('walking to the map marker routes around the back wall to the front terrace',()=>{
 const backup=globalThis.document,noop=()=>{}
 globalThis.document={getElementById:()=>({classList:{add:noop,remove:noop}})}
 try{
  for(const id of ids.slice(1)){
   const seed=7,site=skylineSite(id,seed)
   const actor=new Group(),other=new Group()
   actor.position.set(site.x,0,site.z-5)
   const walks=autoWalk([actor,other],[],()=>0,noop,assert.fail,()=>id,()=>seed,()=>false,true)
   let arrived=false
   walks.walk(site.goal.x,site.goal.z,()=>{arrived=true})
   for(let i=0;i<250&&walks.busy();i++){
    walks.step(.032)
    assert.ok(!skylineBlocked(site,actor.position.x,actor.position.z))
   }
   assert.ok(arrived,id)
   assert.equal(actor.position.x,site.goal.x)
   assert.equal(actor.position.z,site.goal.z)
  }
 }finally{
  if(backup===undefined)delete globalThis.document
  else globalThis.document=backup
 }
})

test('the monument reveals a walker behind it only during an island visit',async()=>{
 const {sight}=await import('../../src/render/hud/sight.ts')
 const scene=new Group(),actors=[new Group(),new Group()]
 skyline(scene,'sky',0)
 const monument=scene.getObjectByName(skylineSite('sky',0).name)
 const reveal=sight(scene,actors,monument)
 const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <clipping_planes_fragment>'}
 monument.getObjectByName('architecture').material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.reveal.value,0)
 reveal(true)
 assert.equal(shader.uniforms.reveal.value,1)
 assert.equal(shader.uniforms.walkers.value[0],actors[0].position)
 assert.ok(shader.fragmentShader.includes('discard'))
 reveal(false)
 assert.equal(shader.uniforms.reveal.value,0)
})
