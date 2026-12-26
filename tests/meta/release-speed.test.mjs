import test from 'node:test'
import assert from 'node:assert/strict'
import {testSchedule,runVerification} from '../../tools/verify-schedule.mjs'
test('bounded scheduling chooses serial heavy suites on small hosts and parallel only on adequate hosts',()=>{
 const memory=10*1024**3
 assert.equal(testSchedule({cores:9,memory}).mode,'serial')
 assert.equal(testSchedule({cores:16,memory}).mode,'parallel')
 assert.equal(testSchedule({cores:16,memory,serial:true}).mode,'serial')
 assert.equal(testSchedule({cores:4,memory,parallel:true}).mode,'parallel')
})
test('all checks run and build never starts before success',async()=>{
 const t=[['lint',[]],['type',[]],['world',[],true],['render',[],true]],seen=[]
 const result=await runVerification(t,['build',[]],async ([name])=>{seen.push(name);return name!=='world'},'parallel')
 assert.equal(result,false);assert.deepEqual(new Set(seen),new Set(['lint','type','world','render']))
 seen.length=0;assert.equal(await runVerification(t,['build',[]],async ([name])=>{seen.push(name);return true},'serial'),true);assert.equal(seen.at(-1),'build')
})
