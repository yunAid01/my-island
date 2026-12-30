import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {siruModel} from '../../src/render/residents/visual/siru.ts'
import {visitScene} from '../../src/render/residents/home/cottage-visit.ts'
import {friend} from '../../src/render/people/friends.ts'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../src/world/residents/roster/neighbors.ts'

test('Siru wears padded floral panels, piped seams and buttons on a fully articulated golden body',()=>{
 const scene=new Scene(),dog=siruModel(scene),other=siruModel(scene)
 const vest=dog.root.getObjectByName('floral-quilt')
 assert.equal(vest.geometry,other.root.getObjectByName('floral-quilt').geometry)
 const box=new Box3().setFromObject(vest,true).getSize(new Vector3())
 assert.ok(box.x>.63&&box.y>.5&&box.z>.56)
 const dye=vest.geometry.attributes.color
 const palette=new Set()
 for(let i=0;i<dye.count;i++)palette.add([dye.getX(i),dye.getY(i),dye.getZ(i)].join())
 assert.ok(palette.size>=9)
 let meshes=0
 dog.root.traverse(o=>{
  if(!o.isMesh)return
  meshes++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert.ok(meshes<16)
 const tail=dog.root.getObjectByName('siru-plume'),angle=tail.rotation.y
 dog.tick(1.17,.85,true)
 assert.notEqual(tail.rotation.y,angle)
 const paws=['left','right'].map(id=>dog.root.getObjectByName('siru-'+id))
 assert.notEqual(paws[0].position.z,paws[1].position.z)
 assert.ok(Math.abs(new Box3().setFromObject(other.root,true).min.y)<.03)
})
test('Siru approaches during play without leaving the frame or appearing in other cottages',()=>{
 const outside=new Scene(),guest=friend(new Scene(),false)
 for(const i of [0,4]){
  const spec=residents[i][0],owner=neighborModel(outside,spec)
  const room=visitScene(owner,guest,spec.id)
  const pet=room.scene.getObjectByName('siru-companion')
  assert.equal(!!pet,i===4)
  if(pet)for(const [w,h] of [[390,844],[1280,800]]){
   for(let j=0;j<32;j++)room.frame(j*.05,.05,0,0,w,h,'hobby',1)
   const p=pet.getWorldPosition(new Vector3())
   assert.ok(p.x>guest.root.position.x&&p.x<owner.root.position.x)
   assert.ok(p.z>room.plan.items[0].z+1.4)
   p.y+=.7;p.project(room.camera)
   assert.ok(Math.abs(p.x)<.55&&Math.abs(p.y)<.67)
  }
  room.dispose()
 }
})
