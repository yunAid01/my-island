import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {cover,focusWalker,walkerWindow} from '../../src/render/people/walker-window.ts'

test('a foreground house can open around the active walker without cutting shared paint on the actor',()=>{
 const camera=new T.PerspectiveCamera(),actor=new T.Vector3(2,0,-4)
 const paint=new T.MeshStandardMaterial(),wall=new T.Mesh(new T.BoxGeometry(),paint)
 const hat=new T.Mesh(wall.geometry,paint)
 paint.customProgramCacheKey=()=>'grain'
 paint.onBeforeCompile=s=>{s.uniforms.grain={value:5}}
 cover(wall)
 const view=walkerWindow()
 const m=view.paint(wall,paint)
 assert.notEqual(m,paint)
 assert.equal(view.paint(hat,paint),paint)
 assert.equal(view.paint(wall,paint),m)
 assert.equal(m.customProgramCacheKey(),'grain:walker')
 const code={uniforms:{},fragmentShader:'#include <clipping_planes_fragment>'}
 m.onBeforeCompile(code)
 assert.equal(code.uniforms.grain.value,5)
 assert.match(code.fragmentShader,/isOrthographic/)
 // A sloping board can be closer than the player but still below their ankle.
 assert.match(code.fragmentShader,/dot\(-vViewPosition-walkerEye,viewMatrix\[1\].xyz\)>-\.8/)
 focusWalker(camera,actor)
 camera.position.set(5,1,8);camera.updateMatrixWorld()
 view.begin(camera)
 assert.deepEqual(code.uniforms.walkerEye.value.toArray(),[-3,0,-12])
 view.begin(camera)
 assert.equal(code.uniforms.walkerEye.value.z,0,'map and scripted views never inherit a cut')
})

test('the glowing window and station name cannot cover a walker visible through a roof',async()=>{
 const {peephole}=await import('../../src/render/island-wide/peephole.ts')
 const root=new T.Group(),view=walkerWindow()
 for(const name of ['rail-glow','station-name']){
  const m=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial())
  m.name=name;root.add(m)
 }
 peephole().open(root)
 for(const m of root.children)assert.notEqual(view.paint(m,m.material),m.material)
})
