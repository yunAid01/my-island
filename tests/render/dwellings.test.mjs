import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {ids} from '../../src/world/terrain.ts'
import {dwelling} from '../../src/render/dwellings.ts'

test('every expedition home meets its landing, fits the lot and has a distinct roofline',()=>{
 const profiles=new Set()
 for(const id of ids.slice(1))for(let i=0;i<4;i++){
  const lot=new Group()
  dwelling(lot,id,i)
  const body=new Box3().setFromObject(lot,true)
  const door=new Box3().setFromObject(lot.getObjectByName('door'),true)
  assert.ok(Math.abs(body.min.y)<.01&&body.max.y>2.5,[id,i,body.min.y,body.max.y].join())
  assert.ok(body.max.x<=1.94&&body.min.x>=-1.94&&body.min.z>=-1.94&&body.max.z<=1.94,id)
  assert.ok(door.min.y<.02&&door.max.y>1.54&&door.max.z>=1.15&&door.max.z<=1.36,id)
  const outline=[]
  lot.traverse(o=>{
   if(!o.isMesh)return
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
   if(o.matrixWorld.elements[13]>2)outline.push(o.matrixWorld.toArray())
  })
  profiles.add(JSON.stringify(outline))
 }
 assert.equal(profiles.size,4*(ids.length-1))
})
