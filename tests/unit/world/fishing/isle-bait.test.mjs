import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baitFish,isleBaits} from '../../../../src/world/fishing/catalog/bait-fish.js'
import {baitFor,choose,chooseLured,fish,fishRequirement,record,restore} from '../../../../src/world/fishing/catalog/fishing.ts'
import {baitsOf,buyIsleBait,castIsleBait,isleBaitCount,isleBaitOn,lureShare,readyIsleBait,useIsleBait} from '../../../../src/world/fishing/gear/isle-bait.ts'
import {validIsleBait} from '../../../../src/world/fishing/gear/isle-bait-save.js'
import {rods} from '../../../../src/world/fishing/gear/fishing-rods.ts'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {supplies} from '../../../../src/world/wardrobe/bag.ts'
import {fishPrice} from '../../../../src/world/fishing/market/fish-sale.ts'
import {ids} from '../../../../src/world/land/terrain.ts'
import {validProfile} from '../../../../server/profile-state.js'
import {initialAccountProfile,joinAccountProfile,splitAccountProfile} from '../../../../server/account-profile-fields.js'

test('every island has two baits and each bait ten fish of its own, added after the older ones',()=>{
 assert.equal(new Set(isleBaits.map(b=>b.id)).size,18);assert.equal(new Set(isleBaits.map(b=>b.name)).size,18)
 for(const id of ids)assert.equal(baitsOf(id).length,2,id)
 for(const b of isleBaits){
  const own=baitFish.filter(f=>f.bait===b.id)
  assert.deepEqual(own.map(f=>f.period),[...Array(4).fill('day'),...Array(4).fill('night'),'rare','rare']);assert.ok(own.every(f=>f.region===b.region&&!fishRequirement(f.name)))
 }
 assert.deepEqual(fish.slice(302).map(f=>f.name),baitFish.map(f=>f.name));assert.equal(new Set(fish.map(f=>f.name)).size,fish.length)
})
test('no ordinary bait, rod, water or hour brings up a bait fish',()=>{
 for(const id of ids)for(const rod of rods)for(const water of ['sea','lake','pool','deep','net','any','lava'])for(const hour of [2,12])for(let i=0;i<60;i++){
  const got=choose(id,hour,i/60,3,rod.id,water)
  if(got)assert.equal(baitFor(got.name),undefined,got.name)
 }
})
test('an island bait brings its own fish three times in four, and otherwise what a worm would',()=>{
 for(const b of isleBaits)for(const hour of [2,12]){
  const water=b.water==='sea'?'sea':b.region==='deep'?'deep':'pool',seen=new Set(),kinds=new Set();let own=0
  for(let i=0;i<4000;i++){
   const got=chooseLured(b.id,b.region,hour,(i+.5)/4000,'basic',water)
   assert.ok(got&&got.region===b.region)
   if(baitFor(got.name)){assert.equal(baitFor(got.name),b.id);own++;seen.add(got.period);kinds.add(got.name)}
  }
  assert.ok(Math.abs(own/4000-lureShare)<.001);assert.equal(kinds.size,6);assert.deepEqual([...seen].sort(),[hour===12?'day':'night','rare'].sort())
 }
})
test('a bait is worth its price on average without beating the special bait by much',()=>{
 const worth=(pick,cost)=>{let sum=0;for(let i=0;i<4000;i++)sum+=fishPrice(pick((i+.5)/4000));return sum/4000-cost}
 for(const b of isleBaits){
  const water=b.water==='sea'?'sea':b.region==='deep'?'deep':'pool'
  const mine=worth(r=>chooseLured(b.id,b.region,12,r,'basic',water),b.price),pearl=worth(r=>choose(b.region,12,r,3,'basic',water),18)
  assert.ok(mine>8&&mine<pearl+12,b.name+' '+mine.toFixed(1)+' / '+pearl.toFixed(1))
 }
})
test('baits are sold only on their island, go into use at once and wait in the box where they do not work',()=>{
 const s=settlement(null);s.miles=200
 assert.equal(buyIsleBait(s,'lava','krill',1),false);assert.equal(buyIsleBait(s,'home','krill',2),false);assert.equal(s.miles,200)
 assert.ok(buyIsleBait(s,'home','krill',5));assert.equal(s.miles,90);assert.ok(isleBaitOn(s,'krill'))
 assert.equal(readyIsleBait(s,'home','sea').id,'krill')
 for(const [region,water] of [['home','pool'],['home','lake'],['ice','sea'],['home','net'],['home','lava']])assert.equal(readyIsleBait(s,region,water),undefined)
 assert.ok(buyIsleBait(s,'home','cornball',1));assert.equal(readyIsleBait(s,'home','lake').id,'cornball');assert.equal(readyIsleBait(s,'home','sea').id,'krill')
 // Two for the same water take turns.
 s.miles=200;buyIsleBait(s,'moon','stardust',1);buyIsleBait(s,'moon','mooncake',1)
 assert.equal(isleBaitOn(s,'stardust'),false);assert.equal(readyIsleBait(s,'moon','pool').id,'mooncake')
 assert.ok(useIsleBait(s,'stardust',true));assert.equal(isleBaitOn(s,'mooncake'),false);assert.ok(isleBaitOn(s,'krill'))
 s.miles=3;assert.equal(buyIsleBait(s,'home','krill',1),false)
})
test('one cast spends one bait, a failed save gives it back, and the last one leaves no trace',()=>{
 const s=settlement(null);s.miles=100;buyIsleBait(s,'home','krill',1);buyIsleBait(s,'home','krill',1)
 assert.equal(castIsleBait(s,'krill',()=>false),false);assert.equal(isleBaitCount(s,'krill'),2)
 assert.ok(castIsleBait(s,'krill',()=>true));assert.ok(isleBaitOn(s,'krill'))
 assert.equal(castIsleBait(s,'krill',()=>false),false);assert.ok(isleBaitOn(s,'krill'))
 assert.ok(castIsleBait(s,'krill',()=>true));assert.deepEqual(s.isleBait,{on:[],stock:{}})
 assert.equal(castIsleBait(s,'krill',()=>true),false);assert.ok(validIsleBait(s.isleBait))
})
test('baits and their fish survive reload, the server check and the split between account and world',()=>{
 const s=settlement(null);s.miles=100;buyIsleBait(s,'home','krill',1)
 assert.deepEqual(settlement(JSON.stringify(s)).isleBait,s.isleBait);assert.ok(supplies(s).some(m=>m.id==='krill'))
 const profile=initialAccountProfile(0);profile.home.isleBait=s.isleBait;record(profile.fish,'청새치',300)
 assert.deepEqual(Object.keys(restore(JSON.stringify(profile.fish))),['청새치'])
 assert.ok(validProfile(profile,0));const {assets,estate}=splitAccountProfile(profile,0)
 assert.deepEqual(joinAccountProfile(assets,estate,0).home.isleBait,s.isleBait)
 for(const bad of [null,[],{on:[],stock:{nope:1}},{on:['krill'],stock:{}},{on:[],stock:{krill:0}},{on:[],stock:{krill:1.5}},{on:['krill','krill'],stock:{krill:1}},{on:[],stock:{},more:1}]){
  assert.equal(validIsleBait(bad),false);assert.equal(validProfile({...profile,home:{...profile.home,isleBait:bad}},0),false)
  assert.equal(settlement(JSON.stringify({...s,isleBait:bad})).isleBait,undefined)
 }
})
