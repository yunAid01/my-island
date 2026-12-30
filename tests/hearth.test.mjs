import test from 'node:test'
import assert from 'node:assert/strict'
import {brazierSlot,burning,changeFire,fireDuration} from '../src/world/homes/hearth.ts'

test('one stick of kindling burns for ten real minutes across reloads, with no double spend',()=>{
 const yard=Array(20).fill(null),home={wood:2},now=1000000000
 assert.equal(brazierSlot,15)
 assert.equal(fireDuration,600000)
 for(const state of [null,'bag']){
  yard[brazierSlot]=state
  assert.ok(changeFire(home,Array.isArray(yard[brazierSlot]),0,true,now).error)
  assert.equal(home.wood,2)
 }
 yard[brazierSlot]=[3,2,1]
 const fire=changeFire(home,Array.isArray(yard[brazierSlot]),0,true,now)
 assert.equal(fire.until,now+600000)
 assert.equal(home.wood,1)
 assert.ok(changeFire(home,Array.isArray(yard[brazierSlot]),fire.until,true,now+1).error)
 assert.equal(home.wood,1)
 const {until}=JSON.parse(JSON.stringify(fire))
 assert.ok(burning(until,now+599999))
 assert.ok(!burning(until,now+600000))
 assert.ok(!burning(Infinity,now))
 assert.ok(changeFire(home,Array.isArray(yard[brazierSlot]),until,false,now+600001).error)
 assert.equal(home.wood,1)
 const second=changeFire(home,Array.isArray(yard[brazierSlot]),until,true,now+600003)
 assert.equal(home.wood,0)
 assert.equal(changeFire(home,Array.isArray(yard[brazierSlot]),second.until,false,now+600004).until,0)
 assert.ok(changeFire(home,Array.isArray(yard[brazierSlot]),0,true,now+600005).error)
 assert.equal(home.wood,0)
})
