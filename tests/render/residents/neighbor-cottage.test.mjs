import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group} from 'three'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {lanes} from '../../../src/world/residents/life/neighbor-walk.ts'
import {neighborCottage} from '../../../src/render/residents/home/neighbor-cottage.ts'

test('the five porch addresses match their roofs and only Hyoseon has the rose cottage',()=>{
 const expected={
  kang:['부두 옆 초록 지붕',0x429858],
  'park-pup':['부두 옆 빨간 지붕',0xde4135],
  min:['부두 옆 청록 지붕',0x56afb8],
  hyoseon:['북서쪽 분홍 지붕',0xf34d90],
  hyerin:['북동쪽 연두 지붕',0x9bd746]
 }
 for(const [i,looks] of residents.entries()){
  const {id}=looks[0],rose=id==='hyoseon'
  const [place,paint]=expected[id]
  assert.equal(lanes[i].place,place)
  const lot=new Group(),house=neighborCottage(lot,i)
  const parts=[]
  house.traverse(m=>{if(m.isMesh)parts.push(m)})
  assert.equal(parts.some(m=>m.geometry.name==='atelier-gable'),rose)
  assert.deepEqual(house.userData.paint,{roof:paint,wall:rose?0xffcadb:id==='hyerin'?0xe3f8bb:0xffdfa0})
  // The painted mesh really carries that roof colour high above the eaves.
  if(!rose){
   const mesh=house.getObjectByName('cottage-paint'),p=mesh.geometry.attributes.position,c=mesh.geometry.attributes.color,want=new Color(paint)
   let near=0
   for(let j=0;j<p.count;j++)if(p.getY(j)>2.4&&Math.hypot(c.getX(j)-want.r,c.getY(j)-want.g,c.getZ(j)-want.b)<.12)near++
   assert.ok(near>400,id+' '+near)
  }
  assert.equal(!!house.getObjectByName('rose-belfry'),rose)
  assert.equal(!!house.getObjectByName('siru-balcony'),id==='hyerin')
  assert.equal(parts.some(m=>m.geometry.name==='roseHeart'),rose)
  // The two big homes have a paved road instead of stepping stones.
  assert.equal(lot.children.filter(m=>m.isMesh).length,i<3?5:0)
  assert.equal(house.rotation.y,[.15,.15,.15,.16,-.16][i])
 }
})
