import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/profile.ts'
import {validProfile} from '../server/profile-state.js'
import {readPose} from '../src/world/pair.ts'
import {boksulCloset} from '../src/render/boksul-closet.ts'

const pose={role:0,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
const store=()=>{
 const data=new Map()
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
}
test('Yun gets a lamb suit immediately, even on old saves. Solo changes stay on this device.',()=>{
 const local=store()
 const first=boksulCloset(null,local)
 assert.equal(first.current(),'sheep')
 assert.equal(first.choose('pajamas'),true)
 assert.equal(boksulCloset(null,local).current(),'pajamas')
 assert.equal(boksulCloset(null,store()).current(),'sheep')
 assert.equal(first.choose('unknown'),false)
 assert.equal(first.current(),'pajamas')
})
test('the closet works in memory if local storage is denied',()=>{
 const fail=()=>{throw Error('denied')}
 const closet=boksulCloset(null,{getItem:fail,setItem:fail})
 assert.equal(closet.choose('pajamas'),false)
 assert.equal(closet.current(),'pajamas')
})
test('only Yun can save an outfit, independently from the neighbor clothing slots and Park',async()=>{
 const local=store()
 const yun=await openProfile(0,null,local,()=>{})
 const before=structuredClone(yun.state.looks)
 assert.equal(validProfile(yun.state,0),true)
 assert.equal(boksulCloset(yun,local).choose('pajamas'),true)
 assert.equal(validProfile(yun.state,0),true)
 for(const look of [null,'pink',5,[],{}])assert.equal(validProfile({...yun.state,boksul:look},0),false)
 const restored=await openProfile(0,null,local,()=>{})
 assert.equal(restored.state.boksul,'pajamas')
 assert.deepEqual(restored.state.looks,before)
 assert.equal(boksulCloset(null,local).current(),'sheep')
 const park=await openProfile(1,null,local,()=>{})
 assert.equal(boksulCloset(park,local).choose('pajamas'),false)
 assert.equal(park.state.boksul,undefined)
 assert.equal(validProfile({...park.state,boksul:'sheep'},1),false)
 assert.equal(boksulCloset(restored,local).choose('sheep'),true)
 assert.equal(boksulCloset(await openProfile(0,null,local,()=>{}),local).current(),'sheep')
})
test('only a Yun pose can carry the two supported outfits. Legacy peers remain valid.',()=>{
 for(const boksul of ['sheep','pajamas']){
  assert.equal(readPose({...pose,boksul},1)?.boksul,boksul)
  assert.equal(readPose({...pose,role:1,boksul},0),null)
 }
 assert.ok(readPose(pose,1))
 for(const bad of [null,{},1,'a',''])assert.equal(readPose({...pose,boksul:bad},1),null)
})
