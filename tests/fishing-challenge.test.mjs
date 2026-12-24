import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FishingChallenge} from '../src/world/fishing-challenge.ts'
const first=.25/.26, second=.5/.26, third=.75/.26
test('common fish requires correctly timed hits, awards victory only once',()=>{
 const c=new FishingChallenge(10,false)
 assert.equal(c.hit(10+first),'hit')
 assert.equal(c.hit(10+second),'hit')
 assert.equal(c.hit(10+third),'won')
 assert.equal(c.hit(10+third+.1),'idle')
 assert.equal(c.snapshot(20).stamina,0)
})
test('misses spend hearts, including repeated taps on one target',()=>{
 const c=new FishingChallenge(0,false)
 assert.equal(c.hit(first),'hit')
 assert.equal(c.hit(first+.01),'miss')
 assert.equal(c.hit(0),'miss')
 assert.equal(c.hit(.05),'lost')
 assert.equal(c.snapshot(2).hearts,0)
 assert.equal(c.hit(second),'idle')
})
test('rare fish is faster, narrower timing, and has more stamina',()=>{
 const normal=new FishingChallenge(0,false),rare=new FishingChallenge(0,true)
 assert.ok(rare.snapshot(.5).position>normal.snapshot(.5).position)
 assert.ok(rare.snapshot(0).tolerance<normal.snapshot(0).tolerance)
 assert.ok(rare.snapshot(0).stamina>normal.snapshot(0).stamina)
 assert.equal(rare.hit(.25/.42),'hit')
 assert.equal(rare.hit(.5/.42),'hit')
 assert.equal(rare.hit(.75/.42),'hit')
 assert.equal(rare.snapshot(2).stamina,2)
})
test('timeout ends without victory even after previous success',()=>{
 const c=new FishingChallenge(0,false)
 assert.equal(c.hit(first),'hit')
 assert.equal(c.snapshot(19).status,'lost')
 assert.equal(c.hit(19),'idle')
})
