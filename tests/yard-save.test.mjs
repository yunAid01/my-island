import test from 'node:test'
import assert from 'node:assert/strict'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {readPose} from '../src/world/talk/pair.ts'

const pose={role:1,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
const layout=()=>[[0,0,0],'bag',null,[8,3,3],null,[3,1,2],'bag',null,null,[5,2,1]]
function storage(){
 const cache=new Map()
 return {getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)}
}

test('legacy profiles and peer poses need no yard, and malformed cached decor leaves other progress intact',async()=>{
 const store=storage()
 const p=await openProfile(1,null,store,()=>{})
 assert.ok(validProfile(p.state,1))
 assert.ok(readPose(pose,0))
 p.state.home.wood=7
 p.change()
 const old=await openProfile(1,null,store,()=>{})
 assert.equal(Object.hasOwn(old.state,'yard'),false)
 const key='kkuik.profile.v1.1',row=JSON.parse(store.getItem(key))
 row.state.yard=[[4,0,0]]
 store.setItem(key,JSON.stringify(row))
 const cleaned=await openProfile(1,null,store,()=>{})
 assert.equal(cleaned.state.yard,undefined)
 assert.equal(cleaned.state.home.wood,7)
})

test('yard placements and materials persist together across a reload and a second device, separated by owner',async()=>{
 const store=storage(),rows=[]
 for(const role of [0,1]){
  const rpc=async body=>{
   if(body.op==='load')return structuredClone(rows[role]??{revision:0,state:null})
   rows[role]={revision:body.revision+1,state:structuredClone(body.state)}
   return {revision:rows[role].revision}
  }
  const p=await openProfile(role,rpc,store,()=>{})
  assert.equal(p.state.yard,undefined)
  p.state.yard=layout()
  p.state.yard[0][2]=role
  p.state.home.wood=3+role
  p.change()
  await p.flush()
  assert.ok(validProfile(rows[role].state,role))
  assert.equal(validProfile(rows[role].state,1-role),false)
  for(const restored of [await openProfile(role,null,store,()=>{}),await openProfile(role,rpc,storage(),()=>{})]){
   assert.deepEqual(restored.state.yard,p.state.yard)
   assert.equal(restored.state.home.wood,3+role)
  }
  const packet={...pose,role,yard:p.state.yard}
  assert.deepEqual(readPose(packet,1-role)?.yard,p.state.yard)
  assert.equal(readPose(packet,role),null)
 }
 assert.notDeepEqual(rows[0].state.yard,rows[1].state.yard)
})

test('save and peer validation exclude duplicate cells, the entrance, bogus slots, turns and embedded owner data',async()=>{
 const {state}=await openProfile(1,null,storage(),()=>{})
 const check=(yard,ok)=>{
  assert.equal(validProfile({...state,yard},1),ok)
  assert.equal(!!readPose({...pose,yard},0),ok)
 }
 for(const yard of [layout(),Array(10).fill('bag'),Array(10).fill(null)])check(yard,true)
 for(const yard of [null,{role:0},[],layout().slice(1),[...layout(),null]])check(yard,false)
 for(const slot of [['0',0,0],[-1,0,0],[9,0,0],[4,1,0],[1,-1,0],[2,4,0],[2,0,4],[2,0,-1],
  [1,2.5,1],[0,0],[1,2,3,4],[8,3,0],{role:0},'owned',false]){
  check([slot,...layout().slice(1)],false)
 }
})
