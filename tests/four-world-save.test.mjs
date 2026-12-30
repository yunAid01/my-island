import test from 'node:test'
import assert from 'node:assert/strict'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {validProfile} from '../server/profile-state.js'
import {firstSave,startMiles} from '../server/four-worlds/save.js'
import {documentId} from '../server/four-worlds/store.js'
test('every seat starts with a valid new save and the same starting miles',()=>{
 assert.equal(startMiles,2000)
 for(let seat=0;seat<5;seat++){
  const p=firstSave(seat)
  assert.ok(validProfile(p,seat%2));assert.equal(p.home.miles,startMiles)
  for(const k of ['wardrobe','petOutfits','boksul','quests'])assert.equal(p[k],undefined,k)
  p.home.miles=0;assert.equal(firstSave(seat).home.miles,startMiles)
 }
})
test('no document is used by two worlds or two people',()=>{
 const ids=Object.entries(fourWorlds).flatMap(([world,{members}])=>members.map(account=>documentId({world,account},'save')))
 assert.equal(ids.length,15);assert.equal(new Set(ids).size,15)
 assert.equal(documentId({world:'dkrc',account:'jiwon'},'save:yejin'),documentId({world:'dkrc',account:'yejin'},'save'))
})
test('one save is one database call, and an older page is still turned away',async()=>{
 const {fourProfile}=await import('../server/four-worlds/requests.js'),state=firstSave(0),calls=[]
 const member={four:true,world:'dkrc',role:0,account:'jiwon',session:'s'}
 const rpc=async(_name,body)=>{calls.push(body);return body.writes[0].expected===3?{docs:{}}:{conflict:true}}
 assert.deepEqual(await fourProfile('k',member,{op:'save',revision:3,state},rpc),{code:200,data:{revision:4}})
 assert.equal(calls.length,1);assert.deepEqual(calls[0].writes,[{id:'e/dkrc/jiwon',expected:3,state}])
 assert.equal((await fourProfile('k',member,{op:'save',revision:2,state},rpc)).code,409)
 await assert.rejects(fourProfile('k',member,{op:'save',revision:3,state},async()=>({error:'session'})),e=>e.sessionEnded)
})
