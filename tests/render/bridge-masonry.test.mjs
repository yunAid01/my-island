import test from 'node:test'
import assert from 'node:assert/strict'
import {bridgeMasonryPixels,masonrySize,bridgeBody,bridgeArchTrim} from '../../src/render/highland/bridge-masonry.ts'
import {Group,Raycaster,Vector3} from 'three'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {crossings} from '../../src/world/homestead/lighthouse.ts'
test('staggered masonry texture has deterministic recessed joints and shaded grain',()=>{
 const a=bridgeMasonryPixels(),b=bridgeMasonryPixels(),w=masonrySize.width
 assert.deepEqual(a.color,b.color);assert.deepEqual(a.relief,b.relief)
 assert.equal(a.color.length,w*masonrySize.height*4)
 const at=(x,y)=>((y*w+x)*4)
 assert.ok(a.relief[at(30,0)]<a.relief[at(30,30)])
 assert.ok(a.relief[at(0,32)]<a.relief[at(0,96)])
 assert.notEqual(a.color[at(45,32)],a.color[at(155,32)])
 const p=new Group(),body=bridgeBody(p,crossings[0])
 assert.equal(body.material.map.image.width,512);assert.equal(body.material.bumpMap.image.height,256);assert.ok(body.material.bumpScale>0)
 assert.equal(body.material.map.repeat.x,.25);assert.equal(body.material.map.repeat.y,.5)
 // Arch apertures remain empty and supporting masonry remains solid.
 p.updateMatrixWorld(true);const ray=new Raycaster(),z=0
 for(let i=0;i<4;i++){
  const x=(i+.5)*crossings[0].long/4
  ray.set(new Vector3(x,2,z-10),new Vector3(0,0,1));assert.equal(ray.intersectObject(body).length,0)
  ray.set(new Vector3(x,6,z-10),new Vector3(0,0,1));assert.ok(ray.intersectObject(body).length)
 }
 const k=joiner(22);bridgeArchTrim(k,crossings[0]);assert.ok(k.triangles()<16000)
})
