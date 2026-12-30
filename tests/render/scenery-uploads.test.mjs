import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sceneryBatch,sceneryPass} from '../../src/render/draw/scenery-pass.ts'

test('hiding only trailing instances or the entire batch never dirties GPU buffers',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
 for(const [i,x] of [0,12,24].entries()){
  mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
  mesh.setColorAt(i,new T.Color(i+1))
 }
 scene.add(mesh);sceneryBatch(mesh)
 const draw=sceneryPass(scene),versions=()=>[mesh.instanceMatrix.version,mesh.instanceColor.version]
 const initial=versions()
 for(const [x,n] of [[0,1],[50,0]]){
  camera.position.x=x
  draw(camera,()=>{assert.equal(mesh.count,n);assert.deepEqual(versions(),initial)})
  assert.equal(mesh.count,3)
  assert.deepEqual(versions(),initial)
 }
 camera.position.x=12
 draw(camera,()=>assert.equal(mesh.instanceMatrix.array[12],12))
 assert.equal(mesh.instanceMatrix.array[12],0)
 assert.equal(mesh.count,3)
 mesh.dispose()
})

test('only uploads the visible slice of instance buffers during draw and clears ranges after',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4)
 for(const [i,x] of [12,0,1,20].entries()){
  batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
  batch.setColorAt(i,new T.Color(0x112233*(i+1)))
 }
 scene.add(batch)
 sceneryBatch(batch)
 const draw=sceneryPass(scene)
 draw(camera,()=>{
  assert.equal(batch.count,2)
  assert.deepEqual(batch.instanceMatrix.updateRanges,[{start:0,count:32}])
  assert.deepEqual(batch.instanceColor.updateRanges,[{start:0,count:6}])
 })
 assert.deepEqual(batch.instanceMatrix.updateRanges,[])
 assert.deepEqual(batch.instanceColor.updateRanges,[])
 batch.dispose()
})

test('dynamic matrix updates invalidate bounds and late-added tint safely restores',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),2)
 batch.setMatrixAt(0,new T.Matrix4().makeTranslation(12,0,-5))
 batch.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,-5))
 scene.add(batch);sceneryBatch(batch)
 const draw=sceneryPass(scene)
 draw(camera,()=>assert.equal(batch.count,1))
 batch.setColorAt(0,new T.Color(0xff0000));batch.setColorAt(1,new T.Color(0x00ff00))
 batch.instanceColor.needsUpdate=true
 const colors=batch.instanceColor.array.slice()
 draw(camera,()=>{assert.equal(batch.count,1);assert.equal(batch.instanceColor.array[1],1)})
 assert.deepEqual(batch.instanceColor.array,colors)
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 batch.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,-5))
 batch.setMatrixAt(1,new T.Matrix4().makeTranslation(12,0,-5))
 batch.instanceMatrix.needsUpdate=true
 draw(camera,()=>{assert.equal(batch.count,1);assert.equal(batch.instanceColor.array[0],1)})
 assert.equal(batch.count,2)
 assert.deepEqual(batch.instanceColor.array,colors)
 batch.dispose()
})
