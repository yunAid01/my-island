import test from 'node:test'
import assert from 'node:assert/strict'
import {catchBonus,catchMileageRange} from '../src/world/fish-guide.ts'
import {monsterMileage,monsterMileageRange,rollMileage,bonusMileage} from '../src/world/mileage.ts'
import {settle} from '../src/world/community.ts'
import {settlement,perform} from '../src/world/settlement.ts'

test('fish and monsters roll bounded rewards with rare and strong encounters biased higher',()=>{
 for(const first of [false,true]){
  const regular=catchMileageRange('day',first),rare=catchMileageRange('rare',first)
  assert.ok(regular[1]>regular[0]&&rare[1]>rare[0])
  assert.equal(catchBonus('day',first,0),regular[0])
  assert.equal(catchBonus('day',first,1),regular[1])
  for(let i=0;i<=100;i++)assert.ok(catchBonus('rare',first,i/100)>catchBonus('day',first,i/100))
 }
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
 for(const first of [true,false]){
  const range=catchMileageRange('rare',first)
  assert.equal(catchBonus('rare',first,0),range[0])
  assert.equal(catchBonus('rare',first,1),range[1])
  assert.ok(catchBonus('rare',first,.5)>rollMileage(range,.5))
 }
 for(const roll of [0,.2,.5,.8,1])assert.equal(rollMileage([5,15],roll,1),rollMileage([5,15],roll))
 assert.equal(bonusMileage([30,60],53),false)
 assert.equal(bonusMileage([30,60],54),true)
 assert.equal(bonusMileage([30,60],60),true)
})
