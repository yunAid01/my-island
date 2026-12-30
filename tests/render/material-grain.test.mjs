import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {tailored} from '../../src/render/wardrobe/tailoring.ts'
import {walker} from '../../src/render/people/walker.ts'
import {squareSeats} from '../../src/render/island-wide/court.ts'

function shaderOf(material){
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>'}
 material.onBeforeCompile(shader)
 return shader
}

test('wood, fired stone and cloth share one filtered surface atlas in local coordinates',()=>{
 const k=joiner(42)
 k.box(0xab6537,0,0,0,1,.2,.1)
 const building=k.bake('timber')
 const {uniforms,vertexShader}=shaderOf(building.material)
 const atlas=uniforms.islandGrain?.value
 assert.ok(atlas?.isDataTexture)
 assert.equal(atlas.wrapS,T.RepeatWrapping)
 assert.equal(atlas.wrapT,T.RepeatWrapping)
 assert.equal(atlas.minFilter,T.LinearMipmapLinearFilter)
 assert.ok(atlas.generateMipmaps)
 assert.ok(atlas.image.data.length<=128*128*4)
 assert.match(vertexShader,/position/)
 for(let i=0;i<4;i++){
  const values=atlas.image.data.filter((_,j)=>j%4===i)
  assert.ok(new Set(values).size>30)
 }
 const seats=squareSeats(),shirt=tailored(new T.Group(),'shirt',0xd84124,0,0,0,1,1,1)
 const bench=seats.getObjectByName('plaza-bench'),pot=seats.getObjectByName('plaza-planter')
 for(const mesh of [bench,pot,shirt]){
  assert.equal(shaderOf(mesh.material).uniforms.islandGrain.value,atlas)
 }
 assert.notEqual(bench.material.customProgramCacheKey(),pot.material.customProgramCacheKey())
 assert.equal(shaderOf(tailored(new T.Group(),'ear',0xffdbba,0,0,0,1,1,1).material).uniforms.islandGrain,undefined)
})

test('fur fibres stay on the same geometry while pet faces blink',()=>{
 const pet=walker(new T.Scene(),'curl')
 const face=pet.root.getObjectByName('portrait'),paw=pet.root.getObjectByName('left')
 const atlas=shaderOf(paw.material).uniforms.islandGrain?.value
 assert.ok(atlas)
 const original=face.geometry
 for(const t of [0,2.62]){
  pet.move(t,0,.016)
  assert.equal(face.geometry,original)
  assert.equal(shaderOf(face.material).uniforms.islandGrain.value,atlas)
 }
})
