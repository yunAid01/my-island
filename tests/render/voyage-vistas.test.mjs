import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {passage} from '../../src/world/park/passage.ts'
import {crossing} from '../../src/render/land/crossing.ts'
import {voyageVistas} from '../../src/render/voyage-vistas/scene.ts'

test('the eight crossings have three different, animated landmarks clear of the vehicle lane',()=>{
 const names=new Set()
 for(const id of ids){
  const route=new T.Group()
  const {root,update}=voyageVistas(route,id)
  assert.equal(root.parent,route)
  if(id==='home'){assert.equal(root.children.length,0);continue}
  assert.deepEqual(root.children.map(g=>g.position.x),[30,64,89])
  const snapshot=()=>{
   route.updateMatrixWorld(true)
   return root.children.map(g=>{
    const transforms=[]
    g.traverse(node=>{if(node.isMesh)transforms.push(...node.matrixWorld.elements)})
    return transforms
   })
  }
  update(4)
  const first=snapshot()
  update(9)
  const moved=snapshot()
  update(4)
  assert.deepEqual(snapshot(),first,'animation follows trip time in both directions')
  for(const [i,landmark] of root.children.entries()){
   assert.notDeepEqual(first[i],moved[i],id+' '+i+' animation')
   assert.ok(landmark.name&&!names.has(landmark.name))
   names.add(landmark.name)
  }
  for(const returning of [false,true]){
   route.scale.x=returning?-1:1
   route.position.x=returning?118:0
   for(const t of [3.5,7,10,14.4,16.5]){
    update(t)
    route.updateMatrixWorld(true)
    for(const landmark of root.children){
     const box=new T.Box3().setFromObject(landmark,true)
     const size=box.getSize(new T.Vector3())
     assert.ok(box.max.z< -7.5&&box.min.z> -20,landmark.name+' clearance')
     assert.ok(size.x>5&&size.y>5&&size.z>3,landmark.name+' volume')
     assert.ok(size.x<19&&size.y<22&&size.z<11,landmark.name+' bounded')
    }
   }
  }
 }
 assert.equal(names.size,24)
})

test('route scenery uses vertex colors and bounded batches, with stable buffers while sailing',()=>{
 for(const id of ids.slice(1)){
  const {root,update}=voyageVistas(new T.Group(),id)
  let faces=0
  const buffers=new Set()
  root.traverse(node=>{
   if(!node.isMesh)return
   const g=node.geometry,{position,color,normal}=g.attributes
   assert.ok(node.material.vertexColors&&g.index)
   for(const a of [position,normal,color]){
    assert.equal(a.count,position.count)
    assert.ok(a.array.every(Number.isFinite))
   }
   assert.ok(g.index.array.every(i=>i<position.count))
   faces+=g.index.count/3
   buffers.add(g)
  })
  assert.ok(faces<36000,id+' '+faces+' triangles')
  assert.ok(buffers.size<=9,id+' draw calls')
  update(13)
  root.traverse(node=>{if(node.isMesh)assert.ok(buffers.has(node.geometry))})
 }
})

test('the travel camera reveals each vignette beside the riders, including the return on mobile',t=>{
 const keys=['innerWidth','innerHeight']
 for(const key of keys){
  const before=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>{if(before)Object.defineProperty(globalThis,key,before);else delete globalThis[key]})
 }
 for(const id of ids.slice(1)){
  const stage=crossing(new T.Scene(),id),mount=new T.Group()
  const stops=stage.root.getObjectByName('voyage-vistas-'+id).children
  for(const [distance,i,back] of [[24,0,false],[57,1,false],[95,2,false],[61,1,true]]){
   globalThis.innerWidth=back?390:1120
   globalThis.innerHeight=back?844:700
   const seconds=3.5+13*distance/118
   const lens=stage.draw(passage(seconds),seconds,mount,back)
   lens.updateMatrixWorld()
   stage.root.updateMatrixWorld(true)
   const center=new T.Box3().setFromObject(stops[i],true).getCenter(new T.Vector3()).project(lens)
   assert.ok(Math.abs(center.x)<.98&&Math.abs(center.y)<.82&&Math.abs(center.z)<1,stops[i].name+' is visible')
   assert.ok(Math.abs(center.x)>.18,stops[i].name+' is clear of the center of the vehicle')
  }
 }
})
