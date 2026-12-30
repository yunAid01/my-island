import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {cottageHobby} from '../../../src/render/residents/home/cottage-hobbies.ts'
import {batch} from '../../../src/render/pets/toys.ts'

const displays={
 kang:['roadster','road-map'],
 'park-pup':['study-lamp','library'],
 min:['tiara','vanity-mirror'],
 hyoseon:['reef','swim-ring'],
 hyerin:['kennel','paw-gallery']
}
for(const [id,[feature,art]] of Object.entries(displays)){
 test(id+' has distinct furniture, wall art and a clear walking lane',()=>{
  const room=new T.Group()
  cottageHobby(room,id)
  const bounds=node=>new T.Box3().setFromObject(node)
  const {min,max}=bounds(room)
  assert.ok(Math.abs(min.y)<.001&&max.y<=3.8,id+' height '+[min.y,max.y])
  assert.ok(min.x>=-1.5&&max.x<=1.5,id+' width '+[min.x,max.x])
  assert.ok(min.z>=-.85&&max.z<=.85,id+' depth '+[min.z,max.z])
  assert.ok(bounds(room.getObjectByName(feature)).getSize(new T.Vector3()).length()>.8)
  const wall=bounds(room.getObjectByName(art))
  assert.ok(wall.min.z<-.79&&wall.max.y>2.7)
  const shared=new T.Group()
  cottageHobby(shared,id)
  const meshes=g=>{const list=[];g.traverse(o=>{if(o.isMesh)list.push(o)});return list}
  const next=meshes(shared)
  meshes(room).forEach((m,i)=>{
   assert.equal(m.geometry,next[i].geometry)
   assert.equal(m.material,next[i].material)
   assert.equal(m.isInstancedMesh,undefined)
  })
  batch(room)
  assert.ok(room.children.length<36,'shared batches '+room.children.length)
 })
}
