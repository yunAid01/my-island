import test from 'node:test'
import assert from 'node:assert/strict'
import {accountHintSnapshot} from '../../../src/app/network/account-hint-snapshot.mjs'
test('one baseline, coalesced hints at 1s floor, no idle reads, fail closed on revoked or failed read',async()=>{
 let now=1000,serial=0,active=true,denied=false,reads=0,stops=0
 const tasks=new Map(),seen=[]
 const scheduler=accountHintSnapshot({reader:{read:async()=>{reads++;return denied?null:{revision:reads}},stop(){stops++}},active:()=>active,onSnapshot:p=>seen.push(p),clock:()=>now,
  setTimer:(fn,delay)=>{tasks.set(++serial,{fn,at:now+delay});return serial},clearTimer:id=>tasks.delete(id)})
 const tick=async t=>{now=t;for(const [id,x] of [...tasks])if(x.at<=now){tasks.delete(id);await x.fn()}}
 assert(scheduler.baseline());await tick(1000);assert.equal(reads,1)
 for(let i=0;i<20;i++)assert(scheduler.hint({expires:4000}))
 assert.equal(tasks.size,1);await tick(2049);assert.equal(reads,1)
 await tick(2050);assert.equal(reads,2);assert.deepEqual(seen,[{revision:1},{revision:2}])
 await tick(15000);assert.equal(reads,2);assert(!scheduler.hint({expires:10000}))
 denied=true;assert(scheduler.hint({expires:17000}));await tick(15000);assert.equal(reads,3);assert.equal(stops,1);assert.equal(seen.at(-1),null)
 assert(!scheduler.hint({expires:18000}));await tick(17000);assert.equal(reads,3)
 active=false
})
