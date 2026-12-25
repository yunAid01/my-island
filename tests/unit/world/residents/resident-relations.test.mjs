import test from 'node:test'
import assert from 'node:assert/strict'
import {initialStage,relationshipLedger,recordGreeting,priorGreeting} from '../../../../src/world/residents/dialogue/resident-relations.ts'
test('five pair stages are symmetric and independent; cross groups start awkward',()=>{
 const pairs=relationshipLedger()
 assert.equal(initialStage(0,1),3);assert.equal(initialStage(3,4),3)
 assert.equal(pairs.stage(0,3),0);assert.equal(pairs.stage(3,0),0)
 for(let i=1;i<=4;i++)pairs.observe([0,3],i)
 assert.equal(pairs.stage(0,3),4);assert.equal(pairs.stage(0,4),0)
 pairs.observe([0,3],4);assert.equal(pairs.stage(0,3),4)
})
test('observations restore independently, reject earlier slot and invalid persisted values',()=>{
 const a=relationshipLedger();a.observe([1,4],23);a.observe([1,4],23)
 const b=relationshipLedger(a.snapshot());assert.equal(b.stage(1,4),1)
 b.observe([1,4],22);assert.equal(b.stage(1,4),1)
 b.observe([1,4],24);assert.equal(b.stage(1,4),2)
 assert.equal(relationshipLedger({'1-4':{visits:999,cycle:24}}).stage(1,4),0)
})
test('a greeting is actor-bound and expires at seven days, no fabricated yesterday',()=>{
 const start=Date.parse('2026-12-24T04:00:00Z')
 const logs=recordGreeting({},'a','kang',start)
 assert.equal(priorGreeting(logs,'b','kang',start+864e5),undefined)
 assert.equal(priorGreeting(logs,'a','kang',start+864e5),'어제')
 assert.equal(priorGreeting(logs,'a','kang',start+1728e5),'저번에')
 assert.equal(priorGreeting(logs,'a','kang',start+7*864e5+1),undefined)
 assert.equal(priorGreeting(logs,'a','kang',start),undefined)
})
