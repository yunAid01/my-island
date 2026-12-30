import test from 'node:test'
import assert from 'node:assert/strict'
import {fish,record} from '../src/world/fishing/catalog/fishing.ts'
import {fishPrice,sellFish} from '../src/world/fishing/market/fish-sale.ts'
import {monsterMileage,monsterMileageRange,rollMileage,bonusMileage} from '../src/world/shops/mileage.ts'
import {settle} from '../src/world/talk/community.ts'
import {settlement,perform} from '../src/world/land/settlement.ts'

test('monsters roll bounded rewards with strong encounters biased higher',()=>{
 for(const hp of [3,4,6,9,12]){
  const range=monsterMileageRange(hp)
  assert.equal(monsterMileage(hp,0),range[0])
  assert.equal(monsterMileage(hp,1),range[1])
  assert.ok(range[1]>range[0]&&range[1]<=100)
 }
 for(let i=0;i<=100;i++)assert.ok(monsterMileage(12,i/100)>monsterMileage(3,i/100))
})

test('loot credits the supplied roll and preserves preexisting pouch bonus',()=>{
 const s=settlement(null),start=s.miles
 assert.equal(perform(s,{type:'loot',i:2,miles:37},1000),true)
 assert.equal(s.miles,start+37)
 assert.equal(s.gear[2],1)
 assert.equal(perform(s,{type:'loot',i:3,miles:41},1001),true)
 assert.equal(s.miles,start+37+46)
 assert.equal(perform(s,{type:'loot',i:3,miles:1000},1002),false)
 assert.equal(s.miles,start+83)
})

test('home has no wild monster anchors; expeditions retain their population',()=>{
 for(let seed=0;seed<100;seed++)assert.equal(settle('home',seed).wild.length,0)
 assert.equal(settle('lava',0).wild.length,14)
})

test('higher rarity biases within the existing range without changing endpoints',()=>{
 for(const hp of [3,6,12]){
  const range=monsterMileageRange(hp)
  assert.equal(monsterMileage(hp,0),range[0])
  assert.equal(monsterMileage(hp,1),range[1])
  const middle=rollMileage(range,.5)
  if(hp===3)assert.equal(monsterMileage(hp,.5),middle)
  else assert.ok(monsterMileage(hp,.5)>middle)
 }
 for(const roll of [0,.2,.5,.8,1])assert.equal(rollMileage([5,15],roll,1),rollMileage([5,15],roll))
 assert.equal(bonusMileage([30,60],53),false)
 assert.equal(bonusMileage([30,60],54),true)
 assert.equal(bonusMileage([30,60],60),true)
})

test('catching only records progress; a sale alone credits the fish, exactly once',()=>{
 const home=settlement(null),start=home.miles,book={}
 const species=fish.find(f=>f.period==='rare')
 assert.equal(perform(home,{type:'catch',i:25},1),false)
 assert.equal(home.caught,0)
 assert.ok(perform(home,{type:'catch',i:0},2));record(book,species.name,65)
 assert.equal(home.miles,start);assert.equal(home.caught,1)
 assert.equal(sellFish(home,book,new Map([[species.name,1]])),fishPrice(species))
 assert.equal(home.miles,start+fishPrice(species));assert.equal(book[species.name].count,0)
 assert.equal(sellFish(home,book,new Map([[species.name,1]])),0)
 assert.equal(home.miles,start+fishPrice(species));assert.equal(book[species.name].total,1)
 assert.equal(home.caught,1)
})
