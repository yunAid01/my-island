import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {parkGardens} from '../../src/render/park-gardens.ts'
import {parkClear} from '../../src/world/theme-park.ts'

test('sculpted Blender fountain and photo booth have detailed bounded indexed meshes',()=>{
 const scene=new Scene(),tick=parkGardens(scene)
 for(const [name,x,z,rx,rz] of [['park-fountain',26,-23,4.38,4.38],['park-photo-booth',30.8,-12.5,1.45,1.35]]){
  const m=scene.getObjectByName(name)
  assert.ok(m?.isMesh,name)
  assert.ok(m.geometry.index.count>1000)
  assert.ok(m.geometry.getAttribute('position').array.every(Number.isFinite))
  const b=new Box3().setFromObject(m,true)
  assert.ok(b.min.x>=x-rx&&b.max.x<=x+rx&&b.min.z>=z-rz&&b.max.z<=z+rz,name)
  assert.ok(b.max.y>3&&b.max.y<6&&b.min.y<=.1,name)
  assert.ok(!parkClear(x,z),name)
 }
 assert.ok(parkClear(30.8,-9.8))
 assert.ok(parkClear(27.8,-12.5))
 const mist=scene.getObjectByName('park-mist')
 // Water drops are placed on the GPU from the park clock, so the clock alone
 // decides where every drop is, forward or back.
 tick(.61);assert.equal(mist.material.uniforms.time.value,.61)
 tick(0);assert.equal(mist.material.uniforms.time.value,0)
 assert.ok(mist.isPoints&&mist.material.uniforms.gravity.value>9)
})
