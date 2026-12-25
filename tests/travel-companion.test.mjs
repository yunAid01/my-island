import test from 'node:test'
import assert from 'node:assert/strict'
import {travelDestination,canFollowDestination} from '../src/world/travel-companion.ts'
test('crew can follow from home to a walking city or park, not to a moving journey',()=>{
 for(const place of ['city','park']){
  const peer={zone:'travel',[place]:true}
  assert.equal(travelDestination(peer),place)
  assert.equal(canFollowDestination(peer,true),true)
  assert.equal(canFollowDestination(peer,false),false)
 }
 for(const peer of [{zone:'travel'},{zone:'travel',city:true,park:true},{zone:'room'},{zone:'home',city:true}]){
  assert.equal(travelDestination(peer),null)
  assert.equal(canFollowDestination(peer,true),peer.zone==='home')
 }
 assert.equal(canFollowDestination({zone:'home'},false),true)
})
