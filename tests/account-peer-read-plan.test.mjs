import test from 'node:test'
import assert from 'node:assert/strict'
import {nextPeerRead} from '../src/app/network/account-peer-read-plan.ts'
import {estimate,representativeLengths} from '../tools/pilots/account-peer-budget/estimate.mjs'
const base={now:10100,lastStart:10000,until:12000,visible:true,blocked:false,idleStable:true,farmEvents:false,rttCeilingMs:100,failures:0}
test('stable observed idle may only defer to 1.5s; field/action observers keep existing cadence',()=>{
 assert.equal(nextPeerRead(base),11500)
 for(const h of [{idleStable:false},{farmEvents:true},{rttCeilingMs:201},{rttCeilingMs:null},{until:null}])assert.equal(nextPeerRead({...base,...h}),11100)
 assert.equal(nextPeerRead({...base,until:11300}),11000,'deadline cannot bypass rate floor')
 assert.equal(nextPeerRead({...base,until:10000}),11100,'expired data cannot extend due time')
})
test('hidden or denied session stops, transient retries bounded and never exceed rate cap',()=>{
 for(const x of [{visible:false},{blocked:true},{failures:4},{now:NaN},{lastStart:12000}])assert.equal(nextPeerRead({...base,...x}),null)
 assert.deepEqual([1,2,3].map(failures=>nextPeerRead({...base,failures})),[12000,14000,18000])
 assert.equal(nextPeerRead({...base,lastStart:null}),10100)
})
test('stable 100ms synthetic RTT maintains authoritative 2s window without inventing freshness',()=>{
 let start=10000,until=12000,reads=1
 for(let i=0;i<39;i++){
  const next=nextPeerRead({...base,lastStart:start,now:start+100,until});assert.ok(next+100<until)
  start=next;until=start+2000;reads++
 }
 assert.equal(start,68500);assert.equal(reads,40)
})
test('2/5/15 seat sensitivity counts independent readers and hidden lease only',()=>{
 assert.equal(estimate([2]).calls,7445);assert.equal(estimate([5]).calls,18614);assert.equal(estimate([5,4,4,2]).calls,55841)
 assert.equal(estimate([5,4,4,2],{moving:1}).calls,73841)
 assert.equal(estimate([5,4,4,2],{visible:0}).calls,6750)
 assert.ok(representativeLengths(5,true).rpc>representativeLengths(2).rpc)
})
