import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {transfer,prepare,maxPrepareQuantity,eat,serveFruit} from '../src/world/homes/kitchen.js'

test('drawer, fridge, counter and table keep real inventory through reconnect',async()=>{
 const db=new Map(),store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 const initial=await openProfile(1,null,store,()=>{})
 const home=initial.state.home
 home.stock=[2,1,1,0]
 home.fruit=[1,0,0]
 assert.equal(serveFruit(home,0),true)
 assert.equal(serveFruit(home,0),false)
 assert.equal(transfer(home,0,true),true)
 assert.equal(transfer(home,3,true),false)
 assert.equal(prepare(home,0),true)
 assert.equal(prepare(home,0),false)
 assert.deepEqual(home.stock,[0,1,1,0])
 assert.equal(validProfile(initial.state,1),true)
 initial.change()
 const fresh=await openProfile(1,null,store,()=>{}),s=fresh.state.home
 assert.equal(transfer(s,0,false),true)
 assert.equal(transfer(s,0,false),false)
 assert.deepEqual(s.stock,[1,1,1,0])
 assert.equal(eat(s,0),true)
 assert.equal(eat(s,0),false)
 for(const i of [-1,1.2,4,NaN,'0']){
  assert.equal(transfer(s,i,true),false)
  assert.equal(prepare(s,i),false)
 }
 for(const bad of [false,[0,0,0],[-1,1,0,0],[2**54,0,0,0]]){
  const home={...s,cupboard:bad}
  assert.equal(validProfile({...fresh.state,home},1),false)
  assert.equal(settlement(JSON.stringify(home)).cupboard,undefined)
 }
})

test('old three-crop bags and full drawers never lose an item',()=>{
 const s=settlement(null)
 s.cupboard=[Number.MAX_SAFE_INTEGER,0,0,1]
 s.stock[0]=2
 assert.equal(transfer(s,0,true),false)
 assert.equal(s.stock[0],2)
 assert.equal(transfer(s,3,false),true)
 assert.equal(s.stock[3],1)
 assert.equal(prepare(s,3),true)
 assert.equal(eat(s,3),true)
})


test('batch preparation has an exact one-crop-per-dish cost and commits atomically',()=>{
 const s=settlement(null);s.stock=[12,5,0,3]
 assert.equal(maxPrepareQuantity(s,0),10);assert.equal(prepare(s,0,10),true);assert.equal(maxPrepareQuantity(s,0),2);assert.deepEqual(s.stock,[2,5,0,3]);assert.deepEqual(s.dishes,[10,0,0,0])
 for(const quantity of [0,-1,1.5,11,NaN,Infinity,'2',3]){
  const before=JSON.stringify(s);assert.equal(prepare(s,0,quantity),false);assert.equal(JSON.stringify(s),before)
 }
 s.dishes[1]=Number.MAX_SAFE_INTEGER-1;assert.equal(maxPrepareQuantity(s,1),1)
 const before=JSON.stringify(s);assert.equal(prepare(s,1,2),false);assert.equal(JSON.stringify(s),before)
 assert.equal(prepare(s,3,3),true);assert.equal(s.stock[3],0);assert.equal(s.dishes[3],3)
})
