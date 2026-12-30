import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {dwelling} from '../../src/render/homes/dwellings.ts'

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
  // Height of the roof line in 24 slices across the lot.
  const outline=Array(24).fill(0),v=new Vector3()
  let triangles=0
  lot.traverse(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position
   triangles+=(o.geometry.index?.count??p.count)/3
   assert.ok(p.array.every(Number.isFinite))
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
    const slot=Math.min(23,Math.max(0,Math.floor((v.x+1.94)/3.88*24)))
    outline[slot]=Math.max(outline[slot],Math.round(v.y*20))
   }
  })
  assert.ok(triangles<26000,id+' '+triangles)
  profiles.add(JSON.stringify(outline))
 }
 assert.equal(profiles.size,4*(ids.length-1))
})

test('facade hardware is a single vertex painted batch shared by each thematic house',()=>{
 for(const id of ids.slice(1)){
  const lots=[new Group(),new Group()];lots.forEach((lot,i)=>dwelling(lot,id,i))
  const [a,b]=lots.map(lot=>lot.getObjectByName('facade-hardware'))
  assert.ok(a&&b)
  assert.equal(a.geometry,b.geometry)
  const geo=a.geometry,p=geo.getAttribute('position')
  assert.ok(geo.getAttribute('color'))
  assert.ok(p.count/3<1100,'small fixed triangle budget')
  const bounds=new Box3().setFromObject(a,true)
  assert.ok(bounds.min.y>.2&&bounds.max.y<2&&bounds.max.z<1.7&&bounds.max.x<1.94&&bounds.min.x>-1.94,id)
 }
})
