import test from 'node:test'
import assert from 'node:assert/strict'
import {accountServerHintRuntime} from '../../../server/account-movement/server-hint-runtime.mjs'
const actor={accountId:'00000000-0000-4000-8000-000000000001',nonce:'00000000-0000-4000-8000-000000000002',worldId:'dkrc',role:4,generation:1,expires:Date.now()+60000}
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_QUOTA_PILOT:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1',ISLAND_ACCOUNT_SERVER_HINT_PILOT:'1'}
const config={mode:'preview',origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',serviceKey:'sb_secret_fixture0000000000000000000000000'}
test('runtime disabled by default, wrong origin, no provider proof or synthetic real network: no RPC/forward',async()=>{
 const unexpected=()=>assert.fail('Unexpected external or domain call')
 const opts={verify:()=>actor,rpc:unexpected,grant:unexpected,proof:unexpected,request:unexpected,config,env,mode:'synthetic'}
 for(const o of [{...opts,env:{}},{...opts,config:{...config,origin:'https://example.org'}},{...opts,mode:'verified-preview'},{...opts,request:fetch},{...opts,env:{...env,VERCEL_ENV:'production'}}]){
  const runtime=accountServerHintRuntime(o)
  for(const [fn,c] of [[runtime.move,{op:'start'}],[runtime.peers,{op:'account-peers'}],[runtime.grant,{op:'account-realtime'}]])assert.equal((await fn('Bearer fixture',c)).status,404)
 }
})
test('one combined snapshot reservation RPC, deny quota before forwarding, malformed movement does not reserve',async()=>{
 const calls=[],unexpected=()=>assert.fail('Unexpected call')
 const runtime=accountServerHintRuntime({verify:()=>actor,rpc:async(name,args)=>{calls.push([name,args]);return {quota:{allowed:false,reason:'budget'},snapshot:null}},grant:unexpected,proof:unexpected,request:unexpected,config,env,mode:'synthetic'})
 assert.equal((await runtime.move('Bearer fixture',{op:'batch',sequence:1,steps:[[255,0]]})).status,400)
 assert.equal(calls.length,0)
 assert.equal((await runtime.peers('Bearer fixture',{op:'account-peers'})).status,429)
 assert.deepEqual(calls,[['quota_peers',{p_nonce:actor.nonce,p_world:'dkrc',p_seat:4,p_generation:1,p_mode:'synthetic'}]])
})
