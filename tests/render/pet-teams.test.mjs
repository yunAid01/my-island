import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {petTeams} from '../../src/render/pets/pet-teams.ts'
import {openProfile} from '../../src/render/online/profile.ts'
const visible=(pet,name)=>{
 let found=false
 pet.root.traverseVisible(node=>{if(node.name===name)found=true})
 return found
}
test('the mirrored outfit follows its pet on the island and never touches the other owner',async()=>{
 for(const role of [0,1]){
  const profile=await openProfile(role,null,{getItem:()=>null,setItem(){}},()=>{})
  const {pets,teams,change,observe,packet}=petTeams(new Scene(),profile)
  assert.equal(teams[0].pets.length,4)
  assert.equal(teams[1].pets.length,3)
  assert.equal(pets.length,1)
  const dressed=[pets[0],teams[1].pets[1]]
  assert.equal(dressed[1].root.userData.petName,'용용이')
  const yun=teams[0].pets[0],park=teams[1].pets[0]
  assert.ok(visible(yun,'wool-hood')&&!visible(park,'wool-hood'))
  const own=role?'park':'boksul',peer=role?'boksul':'park'
  change(role,own,'bunny')
  assert.ok(visible(teams[role].pets[0],'bunny-hood'))
  const saved=structuredClone(profile.state)
  observe({role:1-role,petOutfits:{[peer]:'sheep',[role?'plaza':'dragon']:'bunny'}})
  assert.ok(visible(teams[1-role].pets[0],'wool-hood'))
  assert.ok(visible(dressed[1-role],'bunny-hood'))
  assert.ok(!visible(dressed[role],'bunny-hood'))
  assert.deepEqual(profile.state,saved)
  assert.equal(packet(role).petOutfits[peer],undefined)
  observe({role:1-role,boksul:role?'pajamas':undefined})
  assert.ok(!visible(teams[1-role].pets[0],'wool-hood'))
  assert.ok(!visible(dressed[1-role],'bunny-hood'))
  assert.ok(visible(teams[role].pets[0],'bunny-hood'))
 }
})

test('Yun and Park can both care for YongYong without affecting one another',async()=>{
 for(const role of [0,1]){
  const profile=await openProfile(role,null,{getItem:()=>null,setItem(){}},()=>{})
  const {teams,change,observe,dragonCare,packet}=petTeams(new Scene(),profile)
  const dragons=teams.map(team=>team.pets.find(pet=>pet.root.name==='dragon'))
  const own=dragons[role],peer=dragons[1-role]
  assert.ok(own&&peer&&own.root!==peer.root)
  change(role,'dragon','star')
  observe({role:1-role,petOutfits:{dragon:'bunny'}})
  assert.ok(visible(own,'star-hood')&&!visible(own,'bunny-hood'))
  assert.ok(visible(peer,'bunny-hood')&&!visible(peer,'star-hood'))
  dragonCare(role,'pet')
  for(const dragon of dragons)dragon.move(.4,0,.4)
  assert.ok(visible(own,'dragon-heart')&&!visible(peer,'dragon-heart'))
  assert.equal(packet(role).petOutfits.dragon,'star')
 }
})
