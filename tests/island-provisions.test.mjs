import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {fruitTrees,orchardAction} from '../src/world/farming/orchard.ts'
import {ids} from '../src/world/land/terrain.ts'
import {trade} from '../src/world/shops/port-shops.ts'
import {buyWorms,changeFruit} from '../src/world/shops/provisions.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
import {fruits} from '../src/world/plaza/snack.ts'
import {validProfile} from '../server/profile-state.js'
test('all nine ports sell single worms at the same five-mile price. Five-packs never overdraw',()=>{
 for(const id of ids){
  const state=settlement(null)
  state.miles=29
  assert.equal(trade(state,id,'bait'),true)
  assert.deepEqual([state.worms,state.miles],[1,24])
  for(const invalid of [0,2,5,NaN,-1,1.5,Infinity])assert.equal(buyWorms(state,invalid),false)
  state.miles++
  assert.equal(buyWorms(state,5),true)
  assert.deepEqual([state.worms,state.miles],[6,0])
  assert.equal(trade(state,id,'bait'),false)
  assert.ok(perform(state,{type:'cast',i:0},100))
  assert.equal(state.worms,5)
 }
})
test('buy, carry, save, eat and harvest one of each fruit without paying twice or selling the same crop',()=>{
 const home=settlement(null)
 const profile={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
 orchardAction(home,'create',0,0,0);home.miles=180;orchardAction(home,'expand',0,0,0)
 for(const [i,fruit] of fruitTrees.entries()){
  assert.equal(changeFruit(home,i,'eat'),false)
  home.miles=fruit.sale
  assert.ok(changeFruit(home,i,'buy'))
  assert.equal(home.miles,0)
  assert.equal(changeFruit(home,i,'buy'),false)
  assert.equal(home.fruit[i],1)
  assert.ok(validProfile(profile,0))
  assert.deepEqual(settlement(JSON.stringify(home)).fruit,home.fruit)
  assert.ok(changeFruit(home,i,'eat'))
  assert.equal(home.fruit[i],0)
  home.miles=fruit.price
  assert.equal(orchardAction(home,'buy',i,i,0),'')
  assert.equal(orchardAction(home,'plant',i,i,0),'')
  const time=fruit.minutes*60000
  assert.ok(orchardAction(home,'store',i,i,time-1))
  assert.equal(orchardAction(home,'store',i,i,time),'')
  assert.ok(orchardAction(home,'pick',i,i,time))
  assert.equal(home.miles,0)
  assert.equal(home.fruit[i],1)
 }
 for(const bad of [[-1,1,1],[.3,0,1],[0],[0,0,0,0],null,'x']){
  home.fruit=bad
  assert.equal(validProfile(profile,0),false)
  assert.equal(settlement(JSON.stringify(home)).fruit,undefined)
 }
})
test('fruit snacks replicate on every walkable island without enabling other dishes or travel poses',()=>{
 for(const zone of ids)for(const kind of fruits){
  const snack={kind,age:1.21}
  const pose={zone,seed:0,role:2,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,snack}
  assert.deepEqual(readPose(publicPose(pose),1).snack,snack)
  assert.equal(readPose({...pose,zone:'travel'},1),null)
  if(zone!=='home')assert.equal(readPose({...pose,snack:{...snack,kind:'meat'}},1),null)
 }
})
