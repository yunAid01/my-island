import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {petFriend} from '../../src/render/pet-friends.ts'
import {companionParty} from '../../src/world/companions.ts'

test('all six pets are grounded, distinctly 3D and smaller than their owner',()=>{
 for(const {kind} of companionParty){
  const pet=petFriend(new Scene(),kind)
  let meshes=0;pet.root.traverse(o=>{if(o.isMesh)meshes++})
  assert.ok(meshes>=8,kind)
  for(let i=0;i<24;i++){
   pet.animate(i*.13,0)
   const box=new Box3().setFromObject(pet.root,true)
   assert.ok(Math.abs(box.min.y)<.055,kind+': '+box.min.y)
   const size=box.getSize(new Vector3())
   assert.ok(size.y>.75&&size.y<1.8&&size.x>.65&&size.z>.55,kind+': '+size.toArray())
  }
 }
})
test('pet paws articulate with distance and stop moving when stationary',()=>{
 for(const {kind} of companionParty){
  const pet=petFriend(new Scene(),kind)
  const feet=[]
  pet.root.traverse(o=>{if(o.name.startsWith('paw-'))feet.push(o)})
  assert.ok(feet.length>=2,kind)
  const rest=feet.map(o=>o.position.y)
  const poses=new Set()
  for(let i=0;i<15;i++){
   pet.animate(i*.08,.119)
   poses.add(feet.map(o=>o.position.y.toFixed(3)).join('/'))
   assert.ok(feet.some((o,j)=>Math.abs(o.position.y-rest[j])<.035),kind)
  }
  assert.ok(poses.size>3,kind)
  pet.animate(2,0)
  assert.deepEqual(feet.map(o=>o.position.y),rest,kind)
 }
})
