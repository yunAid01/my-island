
import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Matrix4,Vector3} from 'three'
import {parkGardens} from '../../src/render/park-gardens.ts'
import {parkClear,parkGoal} from '../../src/world/theme-park.ts'
import {hauntedGoal} from '../../src/world/park-haunt.ts'
import {parkAttendants} from '../../src/world/park-social.ts'
import {route} from '../../src/world/footpath.ts'

const scene=new Scene()
parkGardens(scene)
const get=n=>scene.getObjectByName('park-'+n)
test('stone avenues are one finite flush mesh with a repeat-free chamfered tile grid',()=>{
 const mesh=get('avenue-stones'),a=mesh.geometry.getAttribute('position'),c=mesh.geometry.getAttribute('color')
 assert.ok(mesh.isMesh&&a.count>10000&&a.count<240000)
 assert.ok(a.array.every(Number.isFinite)&&c.array.every(Number.isFinite))
 assert.ok(new Set(c.array).size>18)
 const b=new Box3().setFromObject(mesh)
 assert.ok(b.max.y<0&&b.min.y>-.08)
 assert.ok(mesh.receiveShadow&&!mesh.castShadow)
 // Each tile has eight stone triangles and two grout triangles. No duplicate
 // centers exist even in a crossing (and the haunted approach is paved).
 assert.equal(a.count%30,0)
 const centers=new Set()
 let close=false
 for(let i=0;i<a.count;i+=30){
  const x=a.getX(i),z=a.getZ(i),key=x+','+z
  assert.ok(!centers.has(key));centers.add(key)
  if(Math.hypot(x-hauntedGoal.x,z-hauntedGoal.z)<.65)close=true
 }
 assert.ok(close)
})
test('floral carpets stay ankle-scale, away from staff, and never obstruct existing pathways or pet park',()=>{
 const matrix=new Matrix4(),q=new Vector3()
 let total=0
 for(let n=0;n<2;n++){
  const plants=get('garden-carpet-'+n)
  assert.ok(plants.isInstancedMesh&&plants.count>0)
  total+=plants.count
  assert.ok(new Box3().setFromObject(plants).max.y<.30)
  for(let i=0;i<plants.count;i++){
   plants.getMatrixAt(i,matrix);q.setFromMatrixPosition(matrix)
   assert.ok(parkClear(q.x,q.z))
   assert.ok(!parkAttendants.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<2.79))
   assert.ok(!(q.x>29&&q.x<52&&q.z> -57&&q.z< -39))
  }
 }
 assert.ok(total>=350&&total<=2500,total)
 const lawn=get('ornamental-lawn')
 assert.ok(lawn&&new Box3().setFromObject(lawn).max.y<0)
 const lawnPos=lawn.geometry.getAttribute('position')
 for(let i=0;i<lawnPos.count;i++)assert.ok(parkClear(lawnPos.getX(i),lawnPos.getZ(i)))

 for(const i of [4,7,8,10,11,12,13,14,15]){
  const p=parkGoal(i)
  assert.ok(parkClear(p.x,p.z))
  assert.ok(route({x:0,z:13},p,parkClear).length)
 }
})
test('sculpted perimeter hedges sit wholly outside the existing walk limits',()=>{
 const plants=get('border-hedges'),matrix=new Matrix4(),q=new Vector3()
 plants.geometry.computeBoundingBox()
 for(let i=0;i<plants.count;i++){
  plants.getMatrixAt(i,matrix)
  const b=plants.geometry.boundingBox.clone().applyMatrix4(matrix)
  assert.ok(b.min.x>63||b.max.x< -63||b.max.z< -70,i)
  q.setFromMatrixPosition(matrix)
  assert.equal(parkClear(q.x,q.z),false)
 }
})
