import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {reefRockGeometry,reefRockGrain,reefGarden} from '../../../src/render/fishing/aquarium/aquarium-reef.ts'

test('seabed rocks are small indexed smooth meshes with bounded deterministic textures',()=>{
 const a=reefRockGeometry(0),b=reefRockGeometry(2.8)
 assert.equal(a.index.count/3,80)
 assert.ok(a.getAttribute('position').count<80*3)
 assert.ok(a.getAttribute('normal').array.every(Number.isFinite))
 assert.equal(a.getAttribute('position').count,a.getAttribute('uv').count)
 assert.notDeepEqual(a.getAttribute('position').array,b.getAttribute('position').array)
 const texture=reefRockGrain(),other=reefRockGrain()
 assert.equal(texture.image.width,128);assert.equal(texture.image.height,128)
 assert.deepEqual(texture.image.data,other.image.data)
 assert.ok(texture.image.data.every((v,i)=>i%4===3?v===255:v>=195))
 a.dispose();b.dispose();texture.dispose();other.dispose()
})

test('the seabed stays batched and ambient stars do not become fish donations',()=>{
 const scene=new T.Scene(),animate=reefGarden(scene)
 const a=scene.getObjectByName('reef-strata-0'),b=scene.getObjectByName('reef-strata-1')
 const stars=scene.getObjectByName('reef-sea-stars')
 assert.ok(a.isInstancedMesh&&b.isInstancedMesh&&stars.isInstancedMesh)
 assert.equal(a.count+b.count,152);assert.equal(stars.count,5)
 assert.equal(a.material,b.material)
 for(let style=0;style<3;style++){
  animate(1.25,style)
  assert.ok(stars.visible)
  scene.updateMatrixWorld(true);scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
 }
})
