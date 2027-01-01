import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {petTeams} from '../../src/render/pets/pet-teams.ts'
import {openSewingRoom,petModel} from '../../src/render/pets/pet-model.ts'
import {sewPetSuit} from '../../src/render/pets/pet-sewing.ts'
import {newcomersHere,newcomersReady} from '../../src/render/pets/newcomers/model.ts'
import {petParkSlot} from '../../src/world/park/park-pet-play.ts'
import {newcomers,petPlace,petStride,rosters} from '../../src/world/pets/pet-looks.ts'

const meshes=pet=>{const found=[];pet.root.traverseVisible(o=>{if(o.isMesh)found.push(o)});return found}
test('their shapes are fetched only once somebody can see them',async()=>{
 const pet=petModel(new Scene(),'nyang')
 pet.root.visible=false;pet.move(0,0,.016)
 assert.ok(!newcomersHere());assert.equal(meshes(pet).length,0)
 pet.root.visible=true;pet.move(0,0,.016)
 await newcomersReady();await Promise.resolve()
 assert.ok(meshes(pet).some(m=>m.name==='portrait'))
})
test('each stands and walks on the ground, keeps its clothes on and hides its ears under a cap',async()=>{
 openSewingRoom(sewPetSuit);await newcomersReady()
 for(const id of newcomers){
  const pet=petModel(new Scene(),id),box=()=>new Box3().setFromObject(pet.root,true),face=()=>meshes(pet).find(m=>m.name==='portrait').geometry
  let low=9,high=-9,bare=face()
  for(let i=0;i<60;i++){pet.move(i/60,.045,1/60);const b=box();low=Math.min(low,b.min.y);high=Math.max(high,b.min.y);assert.ok(b.max.y<1.9,id)}
  assert.ok(low>-.03&&high<.09,`${id} ${low} ${high}`)
  pet.dress('shop-5')
  const names=meshes(pet).map(m=>m.name)
  assert.ok(names.includes('pet-hat')&&names.includes('pet-coat'),id)
  assert.notEqual(face(),bare,id+' ears')
  pet.dress('base');assert.equal(face(),bare);assert.ok(!meshes(pet).some(m=>m.name==='pet-hat'))
 }
})
test('at most four walk along, in a steady order, and the others are out of sight',()=>{
 const group=petTeams(new Scene(),null),names=role=>group.teams[role].pets.map(p=>p.root.name),first=group.teams[1].pets
 assert.ok(newcomers.every(id=>!group.model(0,id).root.visible&&!group.model(1,id).root.visible))
 group.walk(0,['mongsil','curl','nyang']);assert.equal(group.teams[0].pets.length,3)
 assert.deepEqual(group.teams[0].pets.slice(1),[group.model(0,'nyang'),group.model(0,'mongsil')])
 assert.ok(!group.model(0,'boksul').root.visible)
 group.walk(1,rosters[1]);assert.equal(names(1).length,4);assert.equal(group.teams[1].pets,first)
 assert.equal(group.teams[1].follow({x:0,z:0},'home/0',.016,()=>0).length,4)
})
test('numbers and park lanes stay inside their own member and never move the first pets',()=>{
 for(const role of [0,1]){
  const places=rosters[role].map(id=>petPlace(role,id))
  assert.equal(new Set([...places,4]).size,places.length+1);assert.ok(places.every(p=>p>=0&&p<petStride))
  for(const id of rosters[role])assert.equal(Math.floor(petParkSlot(role,id)/4),role)
 }
 assert.deepEqual(rosters[0].map(id=>petParkSlot(0,id)).slice(0,4),[0,1,2,3])
 assert.equal(petParkSlot(1,'nyang'),7)
})
