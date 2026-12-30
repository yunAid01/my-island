import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {baitKinds,baitCount,buyBait,selectBait,selectedBait} from '../src/world/fishing/gear/bait.ts'
import {choose} from '../src/world/fishing/catalog/fishing.ts'
import {ids} from '../src/world/land/terrain.ts'
import {supplies} from '../src/world/wardrobe/bag.ts'
import {validProfile} from '../server/profile-state.js'

test('legacy worms stay 5 miles and 8% rare; upgraded bait increases rare odds across all islands',()=>{
 const home=settlement(null)
 assert.equal(selectedBait(home),0)
 assert.equal(baitKinds[0].price,5)
 assert.equal(baitKinds[0].rare,.08)
 for(const id of ids)for(const hour of [6,18]){
  let previous=0
  for(const [quality,bait] of baitKinds.entries()){
   let rare=0
   for(let i=0;i<1000;i++)if(choose(id,hour,(i+.5)/1000,quality).period==='rare')rare++
   assert.equal(rare,1000*bait.rare)
   assert.ok(rare>previous)
   previous=rare
  }
  for(let i=0;i<1000;i++)assert.equal(choose(id,hour,i/1000),choose(id,hour,i/1000,0))
 }
})
test('selected bait is purchased with miles, consumed exactly once on cast and survives reload',()=>{
 const s=settlement(null)
 s.worms=3
 s.miles=100
 assert.ok(buyBait(s,2,1))
 assert.equal(s.miles,100-baitKinds[2].price)
 assert.ok(selectBait(s,2))
 assert.equal(selectedBait(s),2)
 assert.equal(baitCount(s,2),1)
 assert.equal(supplies(s,true,false,'materials').find(item=>item.id==='shrimp').count,1)
 assert.ok(perform(s,{type:'cast',i:0},100))
 assert.equal(baitCount(s,2),0)
 assert.equal(s.worms,3)
 const restored=settlement(JSON.stringify(s))
 assert.equal(selectedBait(restored),2)
 assert.equal(perform(restored,{type:'cast',i:0},110),false)
 assert.equal(restored.worms,3)
 assert.ok(selectBait(restored,0))
 assert.ok(perform(restored,{type:'cast',i:0},120))
 assert.equal(restored.worms,2)
})
test('invalid quantities, rarity indices, balances and malformed bait records cannot produce stock',()=>{
 const home=settlement(null)
 const profile={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
 for(const quality of [NaN,-1,4,.2,Infinity]){
  assert.equal(buyBait(home,quality,1),false)
  assert.equal(selectBait(home,quality),false)
 }
 for(const q of [0,2,-1,.5,NaN])assert.equal(buyBait(home,1,q),false)
 home.miles=0
 assert.equal(buyBait(home,1,1),false)
 assert.equal(selectBait(home,1),false)
 home.miles=100
 assert.ok(buyBait(home,1,1))
 assert.ok(selectBait(home,1))
 assert.ok(validProfile(profile,0))
 for(const invalid of [null,{}, {selected:4,stock:[1,0,0]},{selected:1,stock:[-1,0,0]},{selected:1,stock:[1,0]},{selected:1,stock:[1,0,0],extra:1}]){
  home.bait=invalid
  assert.equal(validProfile(profile,0),false)
  assert.equal(settlement(JSON.stringify(home)).bait,undefined)
 }
})
