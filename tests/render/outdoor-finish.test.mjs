import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {plaza,plazaBenches,plazaPlanters,compass} from '../../src/world/plaza/plaza.ts'
import {plazaTree} from '../../src/world/land/walk.ts'
import {plazaMaterial} from '../../src/render/plaza/plaza-material.ts'
import {pathMaterial} from '../../src/render/stone-path/stone-path.ts'
import {surface} from '../../src/render/parts/surface.ts'
import {daylight} from '../../src/render/sky/daylight.ts'
import {grainTile} from '../../src/render/parts/material-grain.ts'
import {gardenWalk} from '../../src/render/online/garden-walk.ts'

test('the first frame contains the furniture casting the baked shadows before distant buildings load',()=>{
 const scene=new T.Scene()
 gardenWalk(scene)
 const floor=scene.getObjectByName('garden-walk')
 const seats=scene.getObjectByName('plaza-seats')
 assert.ok(seats&&seats.parent===floor.parent)
 assert.equal(seats.getObjectByName('plaza-bench').count,plazaBenches.length)
 assert.equal(seats.getObjectByName('plaza-planter').count,plazaPlanters.length)
})

function compile(material){
 const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}}
 material.onBeforeCompile(shader)
 return shader
}
test('the soft ground shade fits existing furniture footprints and leaves the compass unshaded',()=>{
 const a=compile(plazaMaterial()),b=compile(plazaMaterial())
 const texture=a.uniforms.courtShade?.value
 assert.ok(texture?.isDataTexture)
 assert.equal(texture,b.uniforms.courtShade.value)
 const {data,width,height}=texture.image
 assert.equal(data.length,width*height)
 assert.equal(texture.format,T.RedFormat)
 const sample=({x,z})=>data[Math.floor(((z-plaza.z)/32+.5)*height)*width+Math.floor((x/32+.5)*width)]
 for(const site of [...plazaBenches,...plazaPlanters,plazaTree])assert.ok(sample(site)<225)
 for(let i=0;i<16;i++)assert.equal(sample({x:compass.x+5.5*Math.cos(i*Math.PI/8),z:compass.z+5.5*Math.sin(i*Math.PI/8)}),255)
 assert.equal(sample({x:0,z:4}),255)
 assert.match(a.fragmentShader,/courtShade/)
})
test('plaza, lanes and grass reuse filtered grain without changing the other islands',()=>{
 for(const material of [plazaMaterial(),pathMaterial(),surface('home').mat]){
  const shader=compile(material)
  assert.ok(shader.uniforms.islandGrain?.value===grainTile())
  assert.match(shader.fragmentShader,/texture2D\(islandGrain/)
 }
 assert.equal(compile(surface('ice').mat).uniforms.islandGrain,undefined)
})
test('the noon sun rakes across buildings without changing the preview or adding light sources',()=>{
 const scene=new T.Scene(),{sun,update}=daylight(scene,1024),focus=new T.Vector3()
 const original=sun.position.clone()
 update('home',focus,false,10,Date.UTC(2026,11,24,3))
 assert.ok(sun.position.x>35)
 assert.equal(scene.children.filter(o=>o.isLight).length,3)
 update('home',focus,true,10)
 assert.ok(original.distanceTo(sun.position)<1e-6)
})
