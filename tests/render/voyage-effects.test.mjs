import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {routeEffects} from '../../src/render/atlas/route-effects.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('each route has a distinct sculpted detail and a continuous, reusable wake',()=>{
 const profiles=new Set()
 for(const id of ids.filter(i=>i!=='home')){
  const root=new Group(),update=routeEffects(root,id,false)
  const flock=root.getObjectByName('route-detail-'+id)
  const wake=root.getObjectByName('wake-'+id)
  assert.ok(flock.isInstancedMesh)
  assert.ok(flock.geometry.getAttribute('color'))
  flock.geometry.computeBoundingBox()
  const size=flock.geometry.boundingBox.getSize(new Vector3())
  assert.ok(Math.min(size.x,size.y,size.z)>.05)
  profiles.add(flock.geometry.getAttribute('position').array.join(','))
  const p=wake.geometry.getAttribute('position')
  update(new Vector3(39,2,0),7,false)
  const snapshot=p.array.slice()
  update(new Vector3(61,5,1),10,true)
  assert.equal(wake.geometry.getAttribute('position'),p)
  assert.ok(p.array.every(Number.isFinite))
  assert.notDeepEqual(p.array,snapshot)
  assert.ok(flock.instanceMatrix.array.every(Number.isFinite))
  assert.ok(root.children.length<=3)
 }
 assert.equal(profiles.size,8)
})

test('long tracks, palms and reef beds stay within the crossing scenery budget',async()=>{
 const {banks}=await import('../../src/render/atlas/route-banks.ts')
 const {nightRoute}=await import('../../src/render/people/rail-night.ts')
 for(const id of ['moon','amazon','deep']){
  const g=new Group()
  if(id==='moon')nightRoute(g)
  else banks(g,id,0x8499ad)
  let faces=0
  g.traverse(o=>{
   if(o.isMesh)faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
  })
  assert.ok(faces<180000,id+' scenery '+faces+' faces')
 }
})
