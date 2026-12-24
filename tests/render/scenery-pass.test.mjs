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

test('caches static instance bounds and skips traversing unrelated scene nodes',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const filler=new T.Group()
 for(let i=0;i<50;i++)filler.add(new T.Object3D())
 scene.add(filler)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
 for(const [i,x] of [12,0,20].entries())batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
 scene.add(batch)
 sceneryBatch(batch)
 const draw=sceneryPass(scene)
 let traversed=0
 const origTraverse=scene.traverseVisible.bind(scene)
 scene.traverseVisible=cb=>{traversed++;return origTraverse(cb)}
 batch.computeBoundingSphere()
 let matrixReads=0
 const origGet=batch.getMatrixAt.bind(batch)
 batch.getMatrixAt=(i,m)=>{matrixReads++;return origGet(i,m)}
 draw(camera,()=>{assert.equal(batch.count,1)})
 assert.equal(traversed,0)
 assert.equal(matrixReads,3)
 // Second frame with unchanged static batch reuses cached world bounds.
 draw(camera,()=>{assert.equal(batch.count,1)})
 assert.equal(matrixReads,3)
 // Moving the parent invalidates the cached world bounds.
 batch.position.x=-12
 draw(camera,()=>{assert.equal(batch.count,1);assert.equal(batch.instanceMatrix.array[12],12)})
 assert.equal(matrixReads,6)
 // Disposing removes the batch from future passes.
 batch.dispose()
})

test('fractional static parent transform reuses bounds without float precision churn',()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const parent=new T.Group();parent.position.set(.13,.27,0);parent.rotation.y=.07;scene.add(parent)
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
 for(const [i,x] of [15,0,20].entries())batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,-5))
 parent.add(batch);sceneryBatch(batch);batch.computeBoundingSphere()
 let reads=0
 const get=batch.getMatrixAt.bind(batch)
 batch.getMatrixAt=(i,m)=>{reads++;return get(i,m)}
 const draw=sceneryPass(scene)
 draw(camera,()=>assert.equal(batch.count,1))
 assert.equal(reads,3)
 draw(camera,()=>assert.equal(batch.count,1))
 assert.equal(reads,3,'fractional parent world matrix must cache exactly')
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

test('only visible registered meshes belonging to this scene are processed; empty visibility recovers',()=>{
 const scene=new T.Scene(),otherScene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80)
 const group=new T.Group();scene.add(group)
 const create=(parent,x)=>{
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),1)
  mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(x,0,-5))
  parent.add(mesh);sceneryBatch(mesh);return mesh
 }
 const mesh=create(group,20),other=create(otherScene,20)
 const draw=sceneryPass(scene)
 draw(camera,()=>{assert.equal(mesh.count,0);assert.equal(other.count,1)})
 assert.equal(mesh.count,1)
 group.visible=false
 draw(camera,()=>assert.equal(mesh.count,1))
 group.visible=true
 camera.position.x=20
 draw(camera,()=>assert.equal(mesh.count,1))
 mesh.dispose();other.dispose()
})
