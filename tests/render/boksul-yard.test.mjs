import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {boksulYard} from '../../src/render/homes/boksul-yard.ts'
import {yardCenter,nurseryReserved} from '../../src/world/homes/boksul-yard.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {life} from '../../src/render/quests/life.ts'
import {breeze} from '../../src/render/sky/breeze.ts'

test('the kindergarten has world scale, a gabled school, toys, and unobstructed play space',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 const lawn=boksulYard(home)
 assert.ok(lawn.getWorldPosition(new Vector3()).distanceTo(new Vector3(yardCenter.x,0,yardCenter.z))<1e-6)
 assert.ok(lawn.getWorldScale(new Vector3()).distanceTo(new Vector3(1,1,1))<1e-6)
 const bounds=new Box3().setFromObject(lawn)
 assert.ok(bounds.max.y>4&&bounds.max.y<6)
 for(const name of ['school','fence','slide','blocks']){
  const m=lawn.getObjectByName('nursery-'+name)
  assert.ok(m?.isMesh)
  const p=m.geometry.getAttribute('position')
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(p.getX(i))>4.35||Math.abs(p.getZ(i))>2.95,name)
  }
 }
 assert.ok(lawn.children.length<10)
})

test('flowers and grass stay outside the playground',()=>{
 const home=new Scene(),m=new Matrix4(),p=new Vector3()
 home.scale.set(span,rise,span)
 life(home,'home',0)
 breeze(home)
 home.updateWorldMatrix(true,true)
 home.traverse(mesh=>{
  if(!mesh.isInstancedMesh)return
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m)
   p.setFromMatrixPosition(m.premultiply(mesh.matrixWorld))
   assert.ok(!nurseryReserved(p.x,p.z))
  }
 })
})
