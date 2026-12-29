import test from 'node:test'
import assert from 'node:assert/strict'
import {sockets} from './wire.mjs'
import {provider} from './provider.mjs'
import {origin} from './policy.mjs'
import {credentials} from './credentials.mjs'
const pub='sb_publishable_'+'x'.repeat(25),secret='sb_secret_'+'z'.repeat(27)
const project={publishable:pub,service:secret,signal:new AbortController().signal}
test('explicit operator-only temporary hint signing stays in memory, never mixed with a configured key',()=>{
 const env={ISLAND_ACCOUNT_REALTIME_JWT_SECRET:'t'.repeat(40),ISLAND_OPERATOR_TEMPORARY_HINT:'1'}
 const a=credentials(env),b=credentials(env)
 assert.equal(a.privateKey.asymmetricKeyDetails.namedCurve,'prime256v1')
 assert.equal(a.privateKey.equals(b.privateKey),false)
 assert.throws(()=>credentials({...env,ISLAND_ACCOUNT_HINT_SIGNER_PKCS8:'ambiguous'}))
 assert.throws(()=>credentials({...env,ISLAND_OPERATOR_TEMPORARY_HINT:undefined}))
 assert.throws(()=>credentials({...env,VERCEL_ENV:'preview'}))
})
test('service credential never reaches the negative broadcast or unapproved endpoints',async()=>{
 const calls=[]
 const remote=provider({...project,request:async(url,init)=>{
  assert.equal(new URL(url).origin,origin)
  assert.equal(init.redirect,'error')
  calls.push(init)
  return new Response('{"message":"Unauthorized"}',{status:calls.length===1?403:200})
 }})
 await assert.rejects(remote.rpc('commit',{}))
 await assert.rejects(remote.rpc('movement_write',{p_assets:{}}))
 await assert.rejects(remote.rejectWrite({topic:'other',token:'x'}))
 const grant={topic:'island-member-v2:preview:dkrc:0:1:10000000-0000-4000-8000-000000000001',token:'short-lived'}
 await remote.rejectWrite(grant)
 assert.equal(calls[0].headers.apikey,pub)
 assert.equal(calls[0].headers.authorization,'Bearer '+grant.token)
 await assert.rejects(remote.rejectWrite(grant))
 await remote.rpc('scene_access',{p_nonce:null})
 assert.equal(calls[1].headers.apikey,secret)
 assert.equal(calls.length,2)
})
test('tenant suspension, ambiguous 403 and user success cannot establish the write restriction',async()=>{
 const g={topic:'island-member-v2:preview:dkrc:0:1:10000000-0000-4000-8000-000000000001',token:'test',expires:Date.now()+1000}
 for(const [status,body] of [[403,'{"message":"Tenant is suspended"}'],[403,''],[202,''],[401,'{"message":"Unauthorized"}']]){
  let calls=0
  const remote=provider({...project,request:async()=>{calls++;return new Response(body,{status})}})
  await assert.rejects(remote.rejectWrite(g))
  await assert.rejects(remote.publish(g,{}))
  assert.equal(calls,1)
 }
})
test('no public acceptance, reconnect, ambiguous denial or raw user data',async()=>{
 for(const response of [{status:'ok'},{status:'error',response:{reason:'unexpected'}}]){
  const ctl=new AbortController()
  let calls=0
  const wire=sockets({publishable:pub,signal:ctl.signal,fail:()=>ctl.abort(),open:url=>{
   assert.ok(url.startsWith(origin.replace('https','wss')+'/realtime/v1/websocket?apikey='+pub))
   const w={close(){},send(data){
    calls++
    const msg=JSON.parse(data)
    assert.equal(msg.payload.config.private,false)
    assert.equal(Object.hasOwn(msg.payload,'access_token'),false)
    w.onmessage({data:JSON.stringify({...msg,event:'phx_reply',payload:response})})
   }}
   queueMicrotask(()=>w.onopen())
   return w
  }})
  await assert.rejects(wire.join('island-provider-check',null,'public'))
  assert.equal(ctl.signal.aborted,true)
  assert.equal(calls,1)
 }
})
test('failed RPC has fixed error and interrupted runs can still close and return leases',async()=>{
 const ctl=new AbortController()
 ctl.abort()
 let calls=0
 const remote=provider({...project,signal:ctl.signal,request:async(url,init)=>{
  calls++;assert.equal(init.signal.aborted,false)
  return new Response('DO_NOT_PRINT',{status:500})
 }})
 await assert.rejects(remote.rpc('read',{}))
 await assert.rejects(remote.rpc('lease',{p_operation:'release'}),e=>!String(e).includes('DO_NOT_PRINT'))
 await assert.rejects(remote.rpc('probe',{p_op:'close'}))
 assert.equal(calls,2)
})
