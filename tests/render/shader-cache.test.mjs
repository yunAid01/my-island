import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {breeze} from '../../src/render/sky/breeze.ts'
import {woodland,woodlandGeometry} from '../../src/render/plants/woodland.ts'
import {sight} from '../../src/render/hud/sight.ts'
import {plazaFir} from '../../src/render/plants/plaza-fir.ts'

test('breeze deduplicates cloned leaf materials and sets a stable shader cache key',()=>{
 const scene=new T.Scene()
 const sharedLeaf=new T.MeshStandardMaterial({color:0x428849,roughness:.83})
 const geo=new T.BoxGeometry()
 const a=new T.InstancedMesh(geo,sharedLeaf,2)
 const b=new T.InstancedMesh(geo,sharedLeaf,2)
 scene.add(a,b)
 breeze(scene)
 assert.notEqual(a.material,sharedLeaf)
 assert.equal(a.material,b.material)
 assert.equal(a.material.customProgramCacheKey(),'breeze-leaves')
})

test('woodland isolates cached geometry clones and sets a stable wind shader cache key',()=>{
 const first=woodlandGeometry('pine')
 const firstColor=first.getAttribute('color')
 const originalR=firstColor.getX(0)
 firstColor.setX(0,originalR>.5?0:1)
 const second=woodlandGeometry('pine')
 assert.notEqual(first,second)
 assert.equal(second.getAttribute('color').getX(0),originalR)
 assert.equal(second.getAttribute('position').count,first.getAttribute('position').count)
 const scene=new T.Scene()
 const root=woodland(scene,{value:0},'float breeze(vec2 p,float s){return 0.;}')
 const mesh=root.getObjectByName('maple')
 assert.ok(mesh instanceof T.InstancedMesh)
 assert.ok(mesh.material.customProgramCacheKey().startsWith('woodland-wind:'))
})

test('sight deduplicates cloned leaf materials and sets a stable cutout shader cache key',()=>{
 const root=new T.Group()
 const sharedLeaf=new T.MeshStandardMaterial({color:0x15604b,roughness:.83})
 const geo=new T.BoxGeometry()
 const a=new T.InstancedMesh(geo,sharedLeaf,2)
 const b=new T.InstancedMesh(geo,sharedLeaf,2)
 root.add(a,b)
 sight(root,[new T.Group(),new T.Group()])
 assert.notEqual(a.material,sharedLeaf)
 assert.equal(a.material,b.material)
 assert.equal(a.material.customProgramCacheKey(),'sight-cutout')
})

test('plazaFir assigns a stable shader cache key to all windowed materials',()=>{
 const scene=new T.Scene()
 plazaFir(scene)
 const fir=scene.getObjectByName('plaza-fir')
 assert.ok(fir)
 const materials=new Set()
 fir.traverse(o=>{
  if(o instanceof T.Mesh&&!Array.isArray(o.material))materials.add(o.material)
 })
 assert.ok(materials.size>=5)
 for(const m of materials)assert.equal(m.customProgramCacheKey(),'fir-window')
})

test('different woodland gust source must not share a compiled program',()=>{
 const a=woodland(new T.Scene(),{value:0},'float breeze(vec2 p,float s){return 0.;}')
 const b=woodland(new T.Scene(),{value:0},'float breeze(vec2 p,float s){return 1.;}')
 const c=woodland(new T.Scene(),{value:3},'float breeze(vec2 p,float s){return 0.;}')
 const key=root=>root.getObjectByName('tree-fruit-0').material.customProgramCacheKey()
 assert.notEqual(key(a),key(b))
 assert.equal(key(a),key(c))
})

test('sight clones are shared within one scene, but retain separate walker uniforms across scenes',()=>{
 const shared=new T.MeshStandardMaterial({color:0x15604b})
 const geo=new T.BoxGeometry()
 const root1=new T.Group(),root2=new T.Group()
 const a=new T.InstancedMesh(geo,shared,1),b=new T.InstancedMesh(geo,shared,1)
 root1.add(a);root2.add(b)
 const actors1=[new T.Group(),new T.Group()],actors2=[new T.Group(),new T.Group()]
 const show1=sight(root1,actors1),show2=sight(root2,actors2)
 assert.notEqual(a.material,b.material)
 assert.equal(a.material.customProgramCacheKey(),b.material.customProgramCacheKey())
 const shader1={uniforms:{},fragmentShader:'#include <clipping_planes_fragment>'}
 const shader2={uniforms:{},fragmentShader:'#include <clipping_planes_fragment>'}
 a.material.onBeforeCompile(shader1);b.material.onBeforeCompile(shader2)
 show1(true);show2(false);actors1[0].position.x=7
 assert.equal(shader1.uniforms.reveal.value,1)
 assert.equal(shader2.uniforms.reveal.value,0)
 assert.equal(shader1.uniforms.walkers.value[0].x,7)
 assert.equal(shader2.uniforms.walkers.value[0].x,0)
})
