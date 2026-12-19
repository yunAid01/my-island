import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/terrain.ts'
import {ground} from '../src/world/journey.ts'
import {settle,phenomenon} from '../src/world/community.ts'
test('island communities have four neighbors, two wild species and occasional rare variants',()=>{
 for(const id of ids){
  let rare=0
  for(let seed=0;seed<100;seed++){
   const {residents,wild}=settle(id,seed)
   assert.equal(new Set(residents.map(p=>p.name)).size,4,id+' '+seed)
   assert.ok(new Set(wild.map(p=>p.name)).size>=2)
   if(wild.some(p=>p.rare))rare++
   for(const p of [...residents,...wild])assert.notEqual(ground(id,seed,p.x,p.z),null)
  }
  assert.ok(rare>=5&&rare<=20)
 }
})
test('sand pushes, lava warns before knockdown, calm time is safe',()=>{
 assert.ok(phenomenon('desert',2,5,5).x>0)
 assert.ok(phenomenon('lava',0,0,0).message)
 assert.ok(phenomenon('lava',1,0,0).fall)
 assert.equal(phenomenon('lava',9,0,0).fall,false)
})
test('the initial plaza and the center of each arrival path stay clear of houses',()=>{
 for(const p of settle('home',0).residents)assert.ok(Math.abs(p.x)>2.75)
})
