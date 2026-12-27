import test from 'node:test'
import assert from 'node:assert/strict'
import {accountQuotaGuard} from '../../../server/account-movement/quota-guard.mjs'
const actor={accountId:'00000000-0000-4000-8000-000000000001',nonce:'00000000-0000-4000-8000-000000000002',worldId:'dkrc',role:4,generation:1}
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_QUOTA_PILOT:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1'}
test('quota refuses no provider proof, production, disabled, synthetic hosted, malformed data and changed actor',async()=>{
 let forwards=0,queries=0,identity=actor
 const handler=()=>{forwards++;return {status:200}}
 const rpc=async()=>{queries++;return {allowed:true,mode:'synthetic',kind:'move',reservedMessages:5,reservedAuth:0}}
 const verify=()=>identity
 for(const [mode,e] of [['verified-preview',env],['synthetic',{...env,VERCEL_ENV:'production'}],['synthetic',{...env,ISLAND_ACCOUNT_QUOTA_PILOT:'0'}],['synthetic',{...env,VERCEL:'1'}]]){
  const guard=accountQuotaGuard({verify,rpc,mode,env:e})
  assert.equal((await guard.wrap('move',handler)('Bearer fixture',{})).status,404)
 }
 assert.equal(queries,0);assert.equal(forwards,0)
 const guard=accountQuotaGuard({verify,rpc:async()=>{identity={...actor,generation:2};return rpc()},mode:'synthetic',env})
 assert.equal((await guard.wrap('move',handler)('Bearer fixture',{})).status,401);assert.equal(forwards,0)
 identity=actor
 for(const r of [{allowed:true,mode:'synthetic',kind:'move',reservedMessages:1,reservedAuth:0},{allowed:true},{allowed:false,reason:'arbitrary'},{allowed:false,reason:'unknown'}]){
  const g=accountQuotaGuard({verify,rpc:async()=>r,mode:'synthetic',env})
  assert.equal((await g.wrap('move',handler)('Bearer fixture',{})).status,503)
 }
 assert.equal(forwards,0)
 const yes=accountQuotaGuard({verify,rpc,mode:'synthetic',env})
 assert.equal((await yes.wrap('move',handler)('Bearer fixture',{})).status,200);assert.equal(forwards,1)
})
test('durable reservation precedes forwarding even on failure; never refunds or retries handler',async()=>{
 const calls=[]
 const guard=accountQuotaGuard({verify:()=>actor,rpc:async(name,args)=>{
  calls.push([name,args]);return {allowed:true,mode:'synthetic',kind:'grant',reservedMessages:0,reservedAuth:5}
 },mode:'synthetic',env})
 const r=await guard.wrap('grant',()=>{calls.push('handler');throw Error('downstream failed')})('Bearer fixture',{})
 assert.equal(r.status,503);assert.equal(calls.length,2);assert.deepEqual(calls[0],['quota_reserve',{p_nonce:actor.nonce,p_world:actor.worldId,p_seat:4,p_generation:1,p_kind:'grant',p_mode:'synthetic'}]);assert.equal(calls[1],'handler')
})
