import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {tunnelMouth} from '../../src/render/island-rail/portal.ts'
const ray=(o,dir)=>new T.Raycaster(new T.Vector3(...o),new T.Vector3(...dir))
test('the exterior dark surface is recessed within the original stone arch, never a deep black volume',()=>{
 for(const seed of [5,6]){
  const portal=tunnelMouth(seed),dark=portal.getObjectByName('tunnel-dark'),stone=portal.getObjectByName('tunnel-stone')
  portal.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(dark),g=new T.Box3().setFromObject(stone)
  assert(Math.abs(b.min.z+.74)<.001&&Math.abs(b.max.z+.74)<.001)
  assert(b.min.x>=-1.651&&b.max.x<=1.651&&b.max.y<=4.151)
  assert(b.min.z>g.min.z&&b.max.z<g.max.z)
  assert.equal(dark.material.side,T.FrontSide)
  // Regression: original black walls returned two ray hits at each of these
  // sections beyond the stone arch. They must not obstruct either hillside.
  for(const z of [-2,-3,-4])for(const x of [-8,8])
   assert.equal(ray([x,1.2,z],[-Math.sign(x),0,0]).intersectObject(dark).length,0)
  assert.equal(ray([0,1.3,-3],[0,0,1]).intersectObject(dark).length,0,'inward/camera back face')
  assert(ray([0,1.3,3],[0,0,-1]).intersectObject(dark).length>0,'still dark inside the intended portal')
  assert.equal(ray([2.4,1.3,3],[0,0,-1]).intersectObject(dark).length,0,'outside arch remains stone, not dark')
  // Existing rail tick refers to this exact named mesh and can hide it for
  // the true interior carriage view without touching the stone façade.
  dark.visible=false;assert(stone.visible);assert.equal(dark.name,'tunnel-dark')
 }
})
