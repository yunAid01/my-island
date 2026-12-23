import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sceneryBatch,sceneryPass} from '../../src/render/scenery-pass.ts'
import {life} from '../../src/render/life.ts'
import {span,rise} from '../../src/world/harbor.ts'

test('software draws only visible plants, keeps their colors and restores indices for the next pose',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const group=new T.Group()
 group.scale.set(2,1,1)
 scene.add(group)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
 group.add(batch)
 for(const [i,x] of [12,0,9].entries()){
  batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
  batch.setColorAt(i,new T.Color([0xff0000,0x00ff00,0x0000ff][i]))
 }
 sceneryBatch(batch)
 const original=batch.instanceMatrix.array.slice(),colors=batch.instanceColor.array.slice()
 const draw=sceneryPass(scene)
 draw(camera,()=>{
  assert.equal(batch.count,1)
  assert.equal(batch.instanceMatrix.array[12],0)
  assert.equal(batch.instanceColor.array[1],1)
 })
 assert.deepEqual(batch.instanceMatrix.array,original)
 assert.deepEqual(batch.instanceColor.array,colors)
 camera.position.x=18
 assert.throws(()=>draw(camera,()=>{
  assert.equal(batch.count,1)
  assert.equal(batch.instanceMatrix.array[12],9)
  throw Error('stop')
 }),/stop/)
 assert.equal(batch.count,3)
 assert.deepEqual(batch.instanceMatrix.array,original)
 assert.deepEqual(batch.instanceColor.array,colors)
})

test('the home walking view submits fewer than half the habitat triangles and an overview retains every instance',()=>{
 const scene=new T.Scene(),home=new T.Group()
 scene.add(home)
 home.scale.set(span,rise,span)
 const animate=life(home,'home',0)
 const triangles=()=>home.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.getAttribute('position').count)*m.count/3,0)
 const draw=sceneryPass(scene)
 const camera=new T.OrthographicCamera(-13,13,8,-8,.1,500)
 camera.position.set(0,16,13);camera.lookAt(0,0,0)
 const all=triangles()
 draw(camera,()=>assert.ok(triangles()<all/2))
 assert.equal(triangles(),all)
 animate(2)
 camera.zoom=.04
 camera.position.set(0,200,0);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
 draw(camera,()=>assert.equal(triangles(),all))
})

test('hardware preserves off-screen sun shadow casters, but not unrelated instances',()=>{
 const scene=new T.Scene()
 const view=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const sun=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 sun.position.x=12
 sun.updateWorldMatrix(true,false)
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse))
 function batch(castShadow){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
  for(const [i,x] of [0,12,30].entries())mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
  mesh.castShadow=castShadow;scene.add(mesh);sceneryBatch(mesh)
  return mesh
 }
 const caster=batch(true),plain=batch(false),original=caster.instanceMatrix.array.slice()
 const render=sceneryPass(scene,()=>frustum)
 render(view,()=>{
  assert.equal(caster.count,2)
  assert.equal(caster.instanceMatrix.array[28],12)
  assert.equal(plain.count,1)
 })
 assert.equal(caster.count,3)
 assert.equal(plain.count,3)
 assert.deepEqual(caster.instanceMatrix.array,original)
})
