import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {routeFish,routeFishPose} from '../../src/render/atlas/route-fish.ts'
import {coatRouteMaterial,routeMistRange} from '../../src/render/atlas/route-haze.ts'
import {voyageVistas} from '../../src/render/voyage-vistas/scene.ts'

test('route solids share the bank mist curve and live sky tint, not an independent cutoff',()=>{
 const tint=new T.Color(0x8bc0ce)
 for(const id of ['amazon','sky','deep','ice','moon']){
  const mat=coatRouteMaterial(new T.MeshStandardMaterial(),id,0xc7f8ea,tint)
  const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'}
  mat.onBeforeCompile(shader)
  assert.deepEqual(shader.uniforms.mistRange.value.toArray(),routeMistRange(id))
  assert.equal(shader.uniforms.skyTint.value,tint)
  assert.match(shader.fragmentShader,/smoothstep/)
  const {root}=voyageVistas(new T.Group(),id,0xc7f8ea,tint)
  root.traverse(o=>{if(o.material?.isShaderMaterial){assert.equal(o.material.uniforms.routeTint.value,tint);assert.match(o.material.fragmentShader,/routeFade/)}else if(o.isMesh)assert.equal(o.material.customProgramCacheKey(),mat.customProgramCacheKey())})
 }
})
test('original longitudinal fish have distinct dorsal and tail silhouettes with compact geometry',()=>{
 for(const deep of [false,true]){
  const g=routeFish(deep);g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert.ok(min.x<-.9&&max.x>.7&&max.y>.4&&max.z>.4)
  assert.ok(g.attributes.position.count<600)
  assert.ok(g.attributes.color.array.every(Number.isFinite))
 }
 assert.notDeepEqual(routeFish(false).attributes.position.array,routeFish(true).attributes.position.array)
})
test('river fish launch above the surface and dive, maintaining forward motion and mirrored returns',()=>{
 const phase=0,s=.4
 const start=routeFishPose(0,phase,false,false,s)
 const rise=routeFishPose(.6,phase,false,false,s)
 const peak=routeFishPose(1.2,phase,false,false,s)
 const fall=routeFishPose(1.8,phase,false,false,s)
 const finish=routeFishPose(2.4,phase,false,false,s)
 assert.ok(start.y<0&&peak.y>.5&&finish.y<0)
 assert.ok(rise.pitch>0&&fall.pitch<0)
 assert.ok(Math.abs(peak.pitch)<.001&&start.dx<rise.dx&&rise.dx<peak.dx)
 assert.equal(routeFishPose(.6,phase,false,true,s).dx,-rise.dx)
})