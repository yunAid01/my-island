import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {spray,ribbon} from '../../src/render/draw/vfx.ts'

test('sprayed drops follow one clock and keep their launch physics on the GPU',()=>{
 const e=spray({count:40,life:1,velocity:[0,3,0],spread:.1,gravity:9.8,jets:6,radius:.8,size:[.1,.1],color:[0xffffff,0xffffff]})
 assert.ok(e.points.isPoints&&!e.points.frustumCulled)
 assert.equal(e.points.geometry.getAttribute('seed').count,40)
 assert.equal(e.points.material.uniforms.gravity.value,9.8)
 assert.equal(e.points.material.uniforms.jets.value,6)
 e.time.value=2.5;assert.equal(e.points.material.uniforms.time.value,2.5)
})

test('a liquid ribbon lies on its surface along the whole path',()=>{
 const path=[new T.Vector3(0,4,0),new T.Vector3(0,2,1),new T.Vector3(0,0,2)]
 const g=ribbon(path,()=>.5,()=>new T.Vector3(0,0,1),12,.05)
 const p=g.getAttribute('position'),uv=g.getAttribute('uv')
 assert.equal(p.count,13*5)
 for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i))&&Math.abs(p.getX(i))<=.26,'width stays at .5')
 assert.equal(uv.getX(0),0);assert.equal(uv.getX(p.count-1),1)
})

test('drops keep their world size whatever the pixel ratio',async()=>{
 const {pointScale}=await import('../../src/render/draw/vfx.ts')
 // Same screen, low-spec .4 ratio: buffer is smaller, so pixel scale drops in step.
 assert.ok(Math.abs(pointScale(800*.4,45)/pointScale(800,45)-.4)<1e-9)
 const e=spray({count:4,life:1,velocity:[0,1,0],spread:0,gravity:9.8,size:[.1,.1],color:[0,0]})
 const cam=new T.PerspectiveCamera(45,1,.1,100)
 e.points.onBeforeRender({getDrawingBufferSize:v=>v.set(512,320)},null,cam)
 assert.ok(Math.abs(e.points.material.uniforms.scale.value-pointScale(320,45))<1e-9)
})
