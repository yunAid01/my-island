import assert from 'node:assert/strict'
import test from 'node:test'
import {renewTrialLease} from '../tools/pilots/account-provider-check/actors.mjs'

const now=Date.now()
const member=()=>({nonce:'local-only',worldId:'dkrc',role:0,generation:1,until:now+16000,expires:now+870000})
const reply=()=>({ok:true,world:'dkrc',seat:0,generation:1,until:new Date(now+45000).toISOString()})
test('a 29s setup and 16.2s of channel checks need a fresh lease for the second move',async()=>{
 const a=member(),before={...a}
 let calls=0
 assert.ok(a.until<now+16200)
 await renewTrialLease(a,async(name,args)=>{
  calls++
  assert.equal(name,'lease')
  assert.deepEqual(args,{p_nonce:'local-only',p_operation:'renew'})
  return reply()
 },()=>now)
 assert.deepEqual(a,{...before,until:now+45000})
 assert.equal(calls,1)
 assert.ok(a.until>now+16200)
})
test('a stale, foreign or overlong lease never replaces a verified deadline',async()=>{
 for(const change of [{ok:false},{world:'healing'},{seat:1},{generation:2},{until:'broken'},
  {until:new Date(now+16000).toISOString()},{until:new Date(now+870001).toISOString()}]){
  const a=member()
  await assert.rejects(renewTrialLease(a,async()=>({...reply(),...change}),()=>now))
  assert.deepEqual(a,member())
 }
 const expired=member()
 let calls=0
 await assert.rejects(renewTrialLease(expired,async()=>{calls++;return reply()},()=>expired.until))
 assert.equal(calls,0)
 const a=member()
 let t=now
 await assert.rejects(renewTrialLease(a,async()=>{t+=45001;return reply()},()=>t))
 assert.deepEqual(a,member())
})
