import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {residents} from '../../src/world/neighbors.ts'
import {lanes} from '../../src/world/neighbor-walk.ts'
import {neighborCottage} from '../../src/render/neighbor-cottage.ts'
import {forms} from '../../src/render/forms.ts'

test('the five porch addresses match their roofs and only Hyoseon has the rose cottage',()=>{
 const expected={
  kang:['서쪽 초록 지붕',0x429858],
  'park-pup':['서쪽 빨간 지붕',0xde4135],
  min:['동쪽 청록 지붕',0x56afb8],
  hyoseon:['동쪽 분홍 지붕',0xf34d90],
  hyerin:['서쪽 연두 지붕',0x9bd746]
 }
 for(const [i,looks] of residents.entries()){
  const {id}=looks[0],rose=id==='hyoseon'
  const [place,paint]=expected[id]
  assert.equal(lanes[i].place,place)
  const lot=new Group(),house=neighborCottage(lot,i)
  const parts=[]
  house.traverse(m=>{if(m.isMesh)parts.push(m)})
  assert.ok(parts.some(m=>rose?m.geometry.name==='atelier-gable':m.geometry===forms.roof&&m.material.color.getHex()===paint))
  const colorAt=(y,z)=>parts.find(m=>m.position.x===0&&m.position.y===y&&m.position.z===z)?.material.color.getHex()
  assert.equal(colorAt(1,0),rose?0xffcadb:id==='hyerin'?0xe3f8bb:0xffdfa0)
  assert.equal(!!house.getObjectByName('rose-belfry'),rose)
  assert.equal(!!house.getObjectByName('siru-balcony'),id==='hyerin')
  assert.equal(colorAt(.78,1.313),paint)
  assert.equal(parts.some(m=>m.geometry.name==='roseHeart'),rose)
  assert.equal(lot.children.filter(m=>m.isMesh).length,5)
  assert.equal(house.rotation.y,lanes[i].x<0?.15:-.15)
 }
})
