import test from 'node:test'
import assert from 'node:assert/strict'
import {retreatStore} from '../src/render/travel/retreat-store.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'
import {settlement} from '../src/world/land/settlement.ts'
import {retreatState} from '../src/world/travel/retreat.ts'
function memory(){
 const db=new Map()
 return {getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
}
test('retreat saves use the same profile revision as the build price, do not write on failure and keep weapons',async()=>{
 const store=memory()
 let latest=null,revision=0
 const request=async update=>{
  if(update.op==='load')return {revision,state:structuredClone(latest)}
  assert.equal(update.revision,revision)
  assert.ok(validProfile(update.state,1))
  latest=structuredClone(update.state)
  return {revision:++revision}
 }
 const profile=await openProfile(1,request,store,()=>{})
 profile.state.tool='spear'
 const home=profile.state.home
 const book=retreatStore(profile,()=>1,{state:()=>home,save:profile.change})
 assert.deepEqual(book.state('moon'),retreatState())
 assert.ok(validProfile(profile.state,1))
 assert.equal(profile.state.retreats,undefined)
 assert.ok(book.act('moon','build'))
 assert.equal(profile.pending(),false)
 home.wood=3
 assert.equal(book.act('moon','build'),'')
 assert.equal(book.act('moon','plant'),'')
 await profile.flush()
 assert.ok(latest.retreats.moon.built)
 assert.equal(latest.home.wood,0)
 assert.ok(latest.retreats.moon.planted)
 const restored=await openProfile(1,request,memory(),()=>{})
 assert.deepEqual(restored.state,profile.state)
 assert.equal(restored.state.tool,'spear')
 assert.ok(validProfile({...latest,tool:'sword'},1))
 const good=latest.retreats.moon
 for(const retreats of [null,[],{home:good},{unknown:good},{moon:{...good,extra:1}},{moon:{...good,wins:-1}},{moon:{...good,watered:1}},{moon:{...good,style:3}}]){
  assert.equal(validProfile({...latest,retreats},1),false)
 }
})
test('offline role switching keeps separate villa records and saves rewards just once',()=>{
 const home=settlement(null)
 let id=0,saves=0
 const original=globalThis.localStorage
 globalThis.localStorage=memory()
 try{
  const open=()=>retreatStore(null,()=>id,{state:()=>home,save:()=>saves++})
  const book=open()
  assert.equal(book.act('sky','win'),'')
  assert.ok(book.act('sky','harvest'))
  id=1
  assert.equal(book.state('sky').wins,0)
  assert.equal(book.act('moon','win'),'')
  const again=open()
  assert.equal(again.state('moon').wins,1)
  id=0
  assert.equal(again.state('sky').wins,1)
  assert.equal(again.state('moon').wins,0)
  assert.equal(saves,2)
 }finally{globalThis.localStorage=original}
})

test('migrating the shared offline save imports only the signing player’s own island and quest records',async()=>{
 const store=memory()
 store.setItem('kkuik.homestead.v1',JSON.stringify(settlement(null)))
 const retreats={ice:{...retreatState(),wins:2}}
 const daily={day:20000,done:1,from:-1,kind:0,base:0,topic:0}
 store.setItem('kkuik.retreats.v1.1',JSON.stringify(retreats))
 store.setItem('kkuik.daily.v1.1',JSON.stringify(daily))
 const own=(await openProfile(1,null,store,()=>{})).state
 const partner=(await openProfile(0,null,store,()=>{})).state
 assert.deepEqual(own.retreats,retreats)
 assert.deepEqual(own.daily,daily)
 assert.ok(validProfile(own,1))
 assert.equal(partner.retreats,undefined)
 assert.equal(partner.daily,undefined)
})
