import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {craft,fieldPower,recipes} from '../src/world/forge/workbench.ts'
import {availableTool} from '../src/world/forge/equipment.ts'
import {trade} from '../src/world/shops/port-shops.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

const stocked=()=>({...settlement(null),wood:9,miles:112})
test('a new player can craft the first axe from port supplies, then chop wood for a can',()=>{
 const home=settlement(null)
 assert.equal(availableTool('axe',home),'')
 assert.equal(availableTool('can',home),'')
 assert.ok(trade(home,'home','supply'))
 assert.ok(craft(home,'axe'))
 assert.equal(availableTool('axe',home),'axe')
 assert.ok(perform(home,{type:'chop',i:0},1000))
 assert.ok(craft(home,'can'))
 assert.equal(availableTool('can',home),'can')
 assert.equal(home.wood,2)
 const bought=stocked()
 assert.ok(perform(bought,{type:'axe',i:0},1000))
 assert.equal(craft(bought,'axe'),false)
 assert.equal(bought.wood,9)
})
test('every recipe charges the full price exactly once, even on repeated taps',()=>{
 const s=stocked()
 for(const {id,miles,wood} of recipes){
  const before={...s}
  assert.ok(craft(s,id))
  assert.equal(s.wood,before.wood-wood)
  assert.equal(s.miles,before.miles-miles)
  const made=structuredClone(s)
  assert.equal(craft(s,id),false)
  assert.deepEqual(s,made)
 }
 assert.equal(s.miles,0)
 assert.equal(s.wood,0)
})
test('unknown plans and insufficient materials do not spend anything',()=>{
 for(const {id,miles,wood} of recipes){
  for(const cost of [{wood:wood-1},{miles:miles-1}]){
   const home={...stocked(),...cost},before=structuredClone(home)
   assert.equal(craft(home,id),false)
   assert.deepEqual(home,before)
  }
 }
 assert.equal(craft(stocked(),'__proto__'),false)
})
test('an upgrade only affects its own field weapon and stacks once with the pet hammer',()=>{
 const home=stocked()
 assert.equal(availableTool('sword',home),'sword')
 assert.equal(availableTool('spear',home),'spear')
 assert.equal(fieldPower(home,'sword'),1)
 assert.ok(craft(home,'sword'))
 assert.equal(fieldPower(home,'sword'),2)
 assert.equal(fieldPower(home,'spear'),1)
 home.gear[1]=2
 assert.equal(fieldPower(home,'sword'),3)
 assert.equal(fieldPower(home,'spear'),2)
 assert.ok(craft(home,'spear'))
 assert.equal(fieldPower(home,'spear'),3)
})
test('old saves remain valid and malformed upgrades are rejected without discarding the rest',async()=>{
 const profile=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 const home=stocked()
 assert.ok(!Object.hasOwn(home,'forged'))
 assert.ok(validProfile({...profile.state,home},0))
 for(const forged of [null,true,'sword',['axe'],['sword','sword'],['spear',1],{}]){
  const bad={...home,forged}
  assert.equal(validProfile({...profile.state,home:bad},0),false)
  assert.deepEqual(settlement(JSON.stringify(bad)),home)
 }
})
test('crafted tools, weapons and prices round-trip through both account slots and solo play',async()=>{
 for(const role of [0,1]){
  const store={getItem:()=>null,setItem(){}}
  let row={revision:0,state:null}
  const send=async msg=>{
   if(msg.op==='load')return row
   assert.ok(validProfile(msg.state,role))
   row={revision:row.revision+1,state:structuredClone(msg.state)}
   return {revision:row.revision}
  }
  const profile=await openProfile(role,send,store,()=>{})
  const s=profile.state.home
  Object.assign(s,stocked())
  for(const {id} of recipes)assert.ok(craft(s,id))
  profile.change()
  await profile.flush()
  assert.deepEqual((await openProfile(role,send,store,()=>{})).state.home,s)
  assert.deepEqual(settlement(JSON.stringify(s)),s)
 }
})
