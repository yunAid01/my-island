import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {squareSeats} from '../../src/render/island-wide/court.ts'
import {plazaBenches,plazaPlanters} from '../../src/world/plaza/plaza.ts'
import {sceneryPass} from '../../src/render/draw/scenery-pass.ts'

test('plaza furniture shares models, stays within its footprint and follows the seats facing the plaza',()=>{
 const group=squareSeats(),matrix=new T.Matrix4()
 for(const [name,sites,w,d] of [['plaza-bench',plazaBenches,1.12,.5],['plaza-planter',plazaPlanters,1.02,1.02]]){
  const mesh=group.getObjectByName(name)
  assert.ok(mesh?.isInstancedMesh,name)
  assert.equal(mesh.count,sites.length)
  assert.ok(mesh.receiveShadow&&mesh.castShadow)
  mesh.geometry.computeBoundingBox()
  const {min,max}=mesh.geometry.boundingBox
  assert.ok(min.x>=-w&&max.x<=w&&min.z>=-d&&max.z<=d)
  assert.ok(Math.abs(min.y)<.001)
  sites.forEach(({x,z,yaw=0},i)=>{
   mesh.getMatrixAt(i,matrix)
   assert.ok(Math.abs(matrix.elements[12]-x)<1e-5&&Math.abs(matrix.elements[14]-z)<1e-5)
   const forward=new T.Vector3(0,0,1).transformDirection(matrix)
   assert.ok(forward.distanceTo(new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)))<1e-5)
  })
 }
})

test('a close view draws only nearby flowers and furniture and the overview restores every placement',()=>{
 const scene=new T.Scene(),group=squareSeats()
 scene.add(group)
 const draw=sceneryPass(scene)
 const camera=new T.OrthographicCamera(-1,1,2,-1,.1,4)
 const {x,z}=plazaPlanters[0]
 camera.position.set(x,0,z+2)
 const counts=()=>group.children.map(m=>m.count)
 draw(camera,()=>{
  const flowers=group.getObjectByName('atelier-posy')
  assert.ok(flowers?.count>=8&&flowers.count<plazaPlanters.length*8)
  assert.equal(group.getObjectByName('plaza-planter').count,1)
 })
 const total=[plazaBenches.length,plazaPlanters.length,plazaPlanters.length*8]
 assert.deepEqual(counts().sort((a,b)=>a-b),total.sort((a,b)=>a-b))
 const wide=new T.OrthographicCamera(-30,30,20,-20,.1,80)
 wide.position.z=30
 draw(wide,()=>assert.deepEqual(counts().sort((a,b)=>a-b),total))
})
