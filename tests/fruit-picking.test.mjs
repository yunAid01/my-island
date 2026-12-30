import test from 'node:test'
import assert from 'node:assert/strict'
import {applesPerTree,appleRest,coconut,fruitReady,pickApples,pickCoconuts} from '../src/world/farming/fruit-picking.ts'
import {perform,settlement} from '../src/world/land/settlement.ts'
import {finds} from '../src/world/nature/forage.ts'
import {questPool} from '../src/world/quests/hourly-quests.ts'
import {validProfile} from '../server/profile-state.js'
const now=1e12
test('picking takes the apples and leaves the tree standing for the axe',()=>{
 const s=settlement(null);s.axe=true
 assert.equal(pickApples(s,2,now),applesPerTree);assert.equal(s.fruit[0],applesPerTree);assert.equal(s.cut[2],0)
 assert.equal(pickApples(s,2,now+1),0,'the same tree needs a rest');assert.equal(pickApples(s,3,now),applesPerTree)
 assert.equal(perform(s,{type:'chop',i:2},now),true)
 assert.equal(pickApples(s,2,now+appleRest),0,'a stump bears nothing')
 assert.equal(pickApples(s,2,fruitReady(s,2)),applesPerTree)
})
test('picked trees survive a save, broken records are dropped and the server accepts them',()=>{
 const s=settlement(null);pickApples(s,0,now)
 assert.deepEqual(settlement(JSON.stringify(s)).picked,s.picked)
 assert.equal(settlement(JSON.stringify({...s,picked:[1]})).picked,undefined)
 const profile=home=>({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
 assert.ok(validProfile(profile(s),0));assert.equal(validProfile(profile({...s,picked:[-1]}),0),false)

})
test('palms pay a little for coconuts without being felled',()=>{
 const s={miles:3},rests=[0,0]
 assert.equal(pickCoconuts(s,rests,1,now),true);assert.equal(s.miles,3+coconut.miles)
 assert.equal(pickCoconuts(s,rests,1,now+1),false);assert.equal(pickCoconuts(s,rests,5,now),false)
})
test('easy mushrooms earn far less than before',()=>{
 assert.ok(finds.mushroom.price<=5)
 assert.ok(questPool(settlement(null),0,now).length)
})
