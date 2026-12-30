import test from 'node:test'
import assert from 'node:assert/strict'
import {places} from '../../src/world/land/walk.ts'
import {span} from '../../src/world/travel/journey.ts'
import {assertHomeRoute} from '../support/home-walk-fixture.mjs'
import {emptyRounds,presentCommand,presentCount,presentMiles,presentRest,receivePresent,validPresentCommand,validRounds,waitText} from '../../src/world/presents/present-round.js'

const start=1.8e12,claim=(store,seen,now,seat=0)=>presentCommand(store,seat,{op:'presentClaim',seen},now)
test('a set pays once, a repeated claim repeats the answer, and eight hours open the next',()=>{
 const store=emptyRounds(5),home={miles:7}
 assert.equal(receivePresent(home,presentCommand(store,2,{op:'presentRead'},start).result),false)
 assert.deepEqual(home,{miles:7,presents:0})
 const first=claim(store,0,start,2)
 assert.deepEqual(first,{write:true,result:{paid:1,left:presentRest}})
 // The answer was lost: asking again changes nothing and still brings the pay.
 const again=claim(store,0,start+1000,2)
 assert.deepEqual(again,{write:false,result:{paid:1,left:presentRest-1000}})
 assert.equal(receivePresent(home,again.result),true);assert.equal(receivePresent(home,first.result),false)
 assert.deepEqual(home,{miles:7+presentMiles,presents:1})
 const early=claim(store,1,start+presentRest-1,2)
 assert.deepEqual(early,{write:false,result:{paid:1,left:1}});assert.equal(receivePresent(home,early.result),false)
 assert.deepEqual(claim(store,1,start+presentRest,2).result,{paid:2,left:presentRest})
 assert.deepEqual(store.paid,[0,0,2,0,0]);assert.ok(validRounds(store))
})
test('only plain counts and plain questions are accepted',()=>{
 for(const bad of [null,{},{paid:[0],at:[0]},{paid:[0,0,0,0],at:[0,0,0,-1]},{...emptyRounds(),more:1}])assert.equal(validRounds(bad),false)
 for(const bad of [null,{op:'presentClaim'},{op:'presentClaim',seen:-1},{op:'presentRead',seen:0},{op:'other'}])assert.equal(validPresentCommand(bad),false)
 assert.ok(validPresentCommand({op:'presentRead'})&&validPresentCommand({op:'presentClaim',seen:3}))
 assert.deepEqual([presentRest,59*60000,61*60000,1].map(waitText),['8시간','59분','1시간 1분','1분'])
})
test('every present can be walked up to from the plaza',()=>{
 assert.equal(places.length,presentCount)
 for(const [i,[x,z]] of places.entries())assertHomeRoute({x:-.86,z:1.6},{x:x*span,z:z*span},'present '+i)
})
