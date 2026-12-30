import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4,Vector3,OrthographicCamera} from 'three'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {sceneryPass} from '../../src/render/draw/scenery-pass.ts'
import {streetLamps} from '../../src/world/plaza/high-street.ts'
import {streetLamp} from '../../src/render/plaza/street-light.ts'
const time=h=>(h-9)*3600000
test('warm street lamps fade together; only a single light follows the walker',()=>{
 const scene=new Scene(),tick=streetLamp(scene)
 const pools=[],lights=[]
 scene.traverse(o=>{if(o.name==='street-glow')pools.push(o);if(o.isPointLight)lights.push(o)})
 assert.equal(pools.length,streetLamps.length)
 assert.equal(lights.length,1)
 const light=lights[0],initial=light.parent
 tick(time(0),streetLamps.at(-1))
 assert.ok(light.visible&&light.intensity>0)
 assert.notEqual(light.parent,initial)
 assert.ok(pools.every(o=>o.material===pools[0].material))
 assert.equal(pools[0].material.uniforms.level.value,1)
 tick(time(12))
 assert.equal(light.intensity,0)
 assert.equal(pools[0].material.uniforms.level.value,0)
})

test('daylight submits no transparent pools and dusk brings all pools back',()=>{
 const scene=new Scene(),tick=streetLamp(scene)
 const poolCount=()=>{
  let count=0
  scene.traverseVisible(o=>{if(o.name==='street-glow'&&o.material.visible)count++})
  return count
 }
 for(const [hour,n] of [[12,0],[18,streetLamps.length],[0,streetLamps.length],[8,0]]){
  tick(time(hour))
  assert.equal(poolCount(),n)
 }
})

test('one shared frame and pane set stay aligned to every lamp and cull with the camera',()=>{
 const scene=new Scene(),home=new Scene()
 home.scale.set(span,rise,span)
 scene.add(home)
 streetLamp(home)
 scene.updateMatrixWorld()
 const batches=[],roots=[]
 home.traverse(o=>{
  if(o.isInstancedMesh)batches.push(o)
  if(o.name==='새잎 가로등')roots.push(o)
 })
 assert.equal(batches.length,2)
 assert.equal(roots.length,streetLamps.length)
 for(const mesh of batches){
  assert.equal(mesh.count,roots.length)
  const matrix=new Matrix4()
  roots.forEach((root,i)=>{
   mesh.getMatrixAt(i,matrix)
   assert.ok(new Vector3().setFromMatrixPosition(matrix.premultiply(mesh.matrixWorld))
    .distanceTo(root.getWorldPosition(new Vector3()))<1e-5)
  })
 }
 const frame=batches.find(m=>m.castShadow)
 frame.geometry.computeBoundingBox()
 const {min,max}=frame.geometry.boundingBox
 assert.ok(Math.abs(min.y)<.005&&max.y>4&&max.x<.6&&min.x>-.6)
 assert.ok(frame.geometry.attributes.position.count/3<1400)
 const camera=new OrthographicCamera(-2,2,5,-1,.1,10)
 camera.position.set(33,0,49)
 sceneryPass(scene)(camera,()=>assert.deepEqual(batches.map(m=>m.count),[1,1]))
 assert.ok(batches.every(m=>m.count===roots.length))
})
