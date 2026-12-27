import test from 'node:test'
import assert from 'node:assert/strict'
import {refreshPlan,usage} from './cadence.mjs'
test('short token refresh and independent lease renewal never extend authority',()=>{
 const initial={now:0,leaseUntil:45000,grantUntil:20000,visible:true}
 assert.deepEqual(refreshPlan(initial),{at:15000,renewLease:false})
 assert.deepEqual(refreshPlan({...initial,now:15000,grantUntil:35000}),{at:30000,renewLease:true})
 for(const flags of [{visible:false},{now:20000},{grantUntil:46000},{failures:3},{now:19500,failures:1,lastStart:19500}])assert.equal(refreshPlan({...initial,...flags}),null)
 assert.deepEqual(refreshPlan({...initial,now:16000,failures:1,lastStart:15500}),{at:16500,renewLease:false})
})
test('9 unique active accounts worst occupancy, idle zero movement and no hidden traffic',()=>{
 const max=usage(),idle=usage({moving:0}),mixed=usage({moving:.25}),hidden=usage({hidden:true})
 assert.equal(max.messages,39600);assert.equal(max.movementWrites,10800)
 assert.equal(mixed.messages,9900);assert.equal(idle.messages,0);assert.equal(idle.movementWrites,0)
 assert.equal(max.joins,33);assert.equal(max.authUpdates,33*239);assert.equal(max.grants,9*239);assert.equal(max.leaseRenewals,9*119);assert.equal(max.previousJoins,14850)
 assert.equal(hidden.grants,0);assert.equal(hidden.messages,0)
})
