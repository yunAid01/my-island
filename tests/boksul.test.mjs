import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'
import {readPose} from '../src/world/talk/pair.ts'
import {petCloset} from '../src/render/pets/pet-closet.ts'

const pose={role:0,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
const store=()=>{
 const data=new Map()
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
}
test('Yun gets a lamb suit immediately, even on old saves. Solo changes stay on this device.',()=>{
 const local=store()
 const first=petCloset(0,null,local)
 assert.equal(first.current('boksul'),'sheep')
 assert.equal(first.choose('boksul','base'),true)
 assert.equal(petCloset(0,null,local).current('boksul'),'base')
 assert.equal(petCloset(0,null,store()).current('boksul'),'sheep')
 assert.equal(first.choose('boksul','unknown'),false)
 assert.equal(first.current('boksul'),'base')
})
test('the closet works in memory if local storage is denied',()=>{
 const fail=()=>{throw Error('denied')}
 const closet=petCloset(0,null,{getItem:fail,setItem:fail})
 assert.equal(closet.choose('boksul','base'),false)
 assert.equal(closet.current('boksul'),'base')
})
test('only Yun can dress the Yun puppy, independently from the neighbor clothing slots and Park',async()=>{
 const local=store()
 const yun=await openProfile(0,null,local,()=>{})
 const before=structuredClone(yun.state.looks)
 assert.equal(validProfile(yun.state,0),true)
 assert.equal(petCloset(0,yun,local).choose('boksul','base'),true)
 assert.equal(validProfile(yun.state,0),true)
 for(const look of [null,'pink',5,[],{}])assert.equal(validProfile({...yun.state,boksul:look},0),false)
 const restored=await openProfile(0,null,local,()=>{})
 assert.equal(restored.state.boksul,'pajamas')
 assert.deepEqual(restored.state.looks,before)
 assert.equal(petCloset(0,null,local).current('boksul'),'sheep')
 const park=await openProfile(1,null,local,()=>{})
 assert.equal(petCloset(0,park,local).choose('boksul','base'),false)
 assert.equal(park.state.boksul,undefined)
 assert.equal(validProfile({...park.state,boksul:'sheep'},1),false)
 assert.equal(petCloset(0,restored,local).choose('boksul','sheep'),true)
 assert.equal(petCloset(0,await openProfile(0,null,local,()=>{}),local).current('boksul'),'sheep')
})
test('only a Yun pose can use the original Boksul field. Legacy peers remain valid.',()=>{
 for(const boksul of ['sheep','pajamas']){
  assert.equal(readPose({...pose,boksul},1)?.boksul,boksul)
  assert.equal(readPose({...pose,role:1,boksul},0),null)
 }
 assert.ok(readPose(pose,1))
 for(const bad of [null,{},1,'a',''])assert.equal(readPose({...pose,boksul:bad},1),null)
})
