import test from 'node:test'
import assert from 'node:assert/strict'
import {startupLease} from '../src/app/session/account-main-port.ts'

test('two long rendering stages can exceed the initial lease without extending its server TTL',async()=>{
 let now=0,until=45000
 const times=[]
 const refresh=startupLease(()=>until,()=>true,async()=>{
  if(now>=until)throw Error('Revoked')
  times.push(now);until=now+45000
 },()=>now)
 now=800;await refresh()
 now=21100;await refresh()
 now=40800;await refresh()
 now=56500
 assert.ok(now>45000&&now<until)
 assert.deepEqual(times,[21100,40800])
})
test('an expired, hidden or refused startup does not mint a new lease or keep retrying',async()=>{
 let until=30000,now=0,visible=false,calls=0
 const refresh=startupLease(()=>until,()=>visible,async()=>{calls++;until=now},()=>now)
 await assert.rejects(refresh());visible=true;now=30000
 await assert.rejects(refresh());assert.equal(calls,0)
 until=32000
 await assert.rejects(refresh());assert.equal(calls,1)
})
