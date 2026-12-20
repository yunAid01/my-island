import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/friends.ts'
import {companion} from '../../src/render/companion.ts'
import {walker} from '../../src/render/walker.ts'
import {outfit} from '../../src/render/outfit.ts'
import {ride} from '../../src/render/ride.ts'
import {ids} from '../../src/world/terrain.ts'

test('all voyages and companions use custom silhouettes',()=>{
 const scene=new Scene()
 for(const second of [true,false]){
  const player=friend(scene,second)
  companion(scene,second).idle(1)
  for(const id of ids.slice(1)){
   outfit(player.root,id,Number(second))
   ride(scene,id).flap(1)
  }
 }
 for(const kind of ['curl','pajamas','tiger','wawa']){
  const pet=walker(scene,kind)
  if(kind==='pajamas')assert.equal(pet.root.userData.petName,'복슬이')
  pet.move(1,.05,.016)
 }
 scene.traverse(obj=>{
  if(obj.isMesh)assert.doesNotMatch(obj.geometry.type,/Sphere|Circle|Torus|Cylinder|Capsule|Cone|Lathe/)
 })
})
