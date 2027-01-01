import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'
import {readPose} from '../src/world/talk/pair.ts'
import {petCloset} from '../src/render/pets/pet-closet.ts'
import {outfitFor,rosters,validOutfits} from '../src/world/pets/pet-looks.ts'

const pose={zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
function storage(){
 const data=new Map()
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
}
test('one-device play keeps each pet separate, including the white puppies',()=>{
 const store=storage()
 const yun=petCloset(0,null,store),park=petCloset(1,null,store)
 assert.equal(yun.current('boksul'),'sheep')
 assert.equal(yun.choose('plaza','bunny'),false)
 assert.equal(yun.choose('curl','sheep'),true)
 assert.equal(park.choose('wawa','bunny'),true)
 assert.equal(park.choose('dragon','sheep'),true)
 assert.equal(yun.choose('dragon','star'),true)
 assert.equal(park.choose('curl','base'),false)
 assert.equal(park.choose('wawa','unknown'),false)
 assert.equal(yun.choose('tiger','bunny'),true)
 assert.equal(yun.choose('tiger','base'),true)
 const restored=petCloset(0,null,store),other=petCloset(1,null,store)
 assert.deepEqual(rosters[0].map(restored.current),['sheep','base','sheep','star','base','base','base'])
 assert.deepEqual(rosters[1].map(other.current),['base','bunny','sheep','base','base','base'])
 assert.equal(other.current('wawa'),'bunny')
})
test('saves and players that still name the plaza pup stay valid',async()=>{
 const store=storage()
 store.setItem('kkuik.pets.v1.0','{"plaza":"bunny","tiger":"star"}')
 assert.equal(petCloset(0,null,store).current('tiger'),'star')
 const profile=await openProfile(0,null,storage(),()=>{}),petOutfits={plaza:'bunny',curl:'sheep'}
 assert.ok(validProfile({...profile.state,petOutfits},0))
 assert.ok(readPose({...pose,role:0,petOutfits,daycare:['plaza'],companionWear:{plaza:0},companionJewels:{plaza:46}},1))
 assert.equal(validOutfits({plaza:'bunny'},1),false)
})
test('old solo and account saves keep the chosen pajamas until changed',async()=>{
 const store=storage()
 store.setItem('kkuik.boksul.v1.yun','pajamas')
 const first=petCloset(0,null,store)
 assert.equal(first.current('boksul'),'base')
 first.choose('tiger','bunny')
 assert.equal(petCloset(0,null,store).current('boksul'),'base')
 const yun=await openProfile(0,null,store,()=>{})
 yun.state.boksul='pajamas'
 const next=petCloset(0,yun)
 assert.equal(next.current('boksul'),'base')
 assert.equal(next.current('tiger'),'base')
 next.choose('boksul','bunny')
 const loaded=await openProfile(0,null,store,()=>{})
 assert.equal(petCloset(0,loaded).current('boksul'),'bunny')
 assert.equal(validProfile(loaded.state,0),true)
 assert.equal(loaded.state.boksul,undefined)
 assert.equal(outfitFor({role:0,boksul:'pajamas'},'boksul'),'base')
 assert.equal(outfitFor({role:0},'boksul'),'sheep')
})
test('both online profiles survive reload and only broadcast their own pets',async()=>{
 const store=storage(),rows=[null,null]
 for(const role of [0,1]){
  const rpc=async body=>{
   if(body.op==='load')return {revision:rows[role]?1:0,state:rows[role]}
   assert.ok(validProfile(body.state,role))
   rows[role]=structuredClone(body.state)
   return {revision:1}
  }
  const profile=await openProfile(role,rpc,store,()=>{})
  const before=structuredClone(profile.state.looks),closet=petCloset(role,profile)
  for(const id of rosters[role])assert.equal(closet.choose(id,'bunny'),true)
  for(const id of rosters[1-role])if(!rosters[role].includes(id))assert.equal(closet.choose(id,'sheep'),false)
  const packet=readPose({...pose,role,...closet.packet()},1-role)
  assert.ok(packet)
  for(const id of rosters[role])assert.equal(outfitFor(packet,id),'bunny')
  await profile.flush()
  const loaded=await openProfile(role,rpc,storage(),()=>{})
  assert.deepEqual(loaded.state.looks,before)
  for(const id of rosters[role])assert.equal(petCloset(role,loaded).current(id),'bunny')
  assert.equal(petCloset(1-role,loaded).choose(rosters[1-role][0],'bunny'),false)
 }
})
test('save and pair validators reject unknown ids, foreign slots and invalid outfits',async()=>{
 for(const role of [0,1]){
  const profile=await openProfile(role,null,storage(),()=>{})
  for(const bad of [null,[],42,'bunny',{other:'sheep'},{[rosters[1-role][0]]:'base'},{[rosters[role][0]]:'rabbit'},JSON.parse('{"__proto__":"sheep"}')]){
   assert.equal(validOutfits(bad,role),false)
   assert.equal(validProfile({...profile.state,petOutfits:bad},role),false)
   assert.equal(readPose({...pose,role,petOutfits:bad},1-role),null)
  }
  for(const id of rosters[role])for(const look of ['sheep','bunny','acorn','star','base']){
   const petOutfits={[id]:look}
   assert.ok(validOutfits(petOutfits,role))
   assert.ok(validProfile({...profile.state,petOutfits},role))
   assert.ok(readPose({...pose,role,petOutfits},1-role))
  }
 }
})

test('forest and night outfits round-trip without corrupting the legacy puppy field',async()=>{
 for(const role of [0,1]){
  const store=storage()
  const profile=await openProfile(role,null,store,()=>{})
  const closet=petCloset(role,profile)
  for(const look of ['acorn','star']){
   for(const id of rosters[role])assert.equal(closet.choose(id,look),true)
   assert.equal(closet.packet().boksul,undefined)
   assert.equal(profile.state.boksul,undefined)
   assert.ok(validProfile(profile.state,role))
   const remote=readPose({...pose,role,...closet.packet()},1-role)
   const loaded=petCloset(role,await openProfile(role,null,store,()=>{}))
   for(const id of rosters[role]){
    assert.equal(outfitFor(remote,id),look)
    assert.equal(loaded.current(id),look)
   }
  }
 }
})
