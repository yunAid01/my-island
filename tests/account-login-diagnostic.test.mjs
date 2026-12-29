import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import test from 'node:test'
import world from '../api/world.js'
import {reportAccountPreview} from '../server/account-preview-rpc.js'

const ready={accounts:9,memberships:15,worlds:4,provisioned:true,gameReady:false}
const address=[192,0,2,11].join('.'),v6=['2001','db8','','1'].join(':')
const forwarded='x-vercel-forwarded-for'
const sample=()=>randomBytes(32).toString('hex')
const credentials={op:'account-login',loginId:sample().slice(0,16),password:sample(),worldId:'dkrc'}
const expectedFailure={ok:false,error:'계정 입장이 아직 준비되지 않았어요.'}

function fixture(t,{warm=false}={}){
 const settings={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
  ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co',
  ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+sample(),ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:sample()}
 const before=Object.keys(settings).map(k=>[k,process.env[k]])
 t.after(()=>{for(const [k,v] of before)if(v===undefined)delete process.env[k];else process.env[k]=v})
 Object.assign(process.env,settings)
 const logs=[],calls=[]
 const expectLogs=(...codes)=>{
  // Never include unexpected console output in assertion details.
  assert.ok(JSON.stringify(logs)===JSON.stringify(codes.map(code=>['[island-account-preview] '+code])),'unexpected diagnostic output')
  logs.length=0
 }
 for(const level of ['warn','log','info','error','debug'])t.mock.method(console,level,(...args)=>logs.push(args))
 // The route marker is process-wide. This case should work in isolation
 // as well as after another test has reached the handler.
 if(warm){reportAccountPreview('login-post');logs.length=0}
 const io={readiness:()=>Response.json(ready),attempt:()=>Response.json({allowed:false,retryAfter:7})}
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  const name=url.endsWith('/island_account_readiness_draft')?'readiness':url.endsWith('/island_account_login_attempt_draft')?'attempt':'unexpected'
  calls.push(name)
  if(init.method!=='POST'||init.redirect!=='error'||init.cache!=='no-store'||!init.signal||
    init.headers.apikey!==settings.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY||init.headers.Authorization)calls.push('transport-contract')
  if(name==='attempt'){
   const args=JSON.parse(init.body)
   if(Object.keys(args).length!==2||args.p_login!==credentials.loginId||!/^[a-f0-9]{64}$/.test(args.p_client_hash))calls.push('unexpected-arguments')
  }
  return io[name]()
 })
 const post=async(headers={},status=503,body=credentials)=>{
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(s){this.data=JSON.parse(s)}}
  await world({method:'POST',headers,body},res)
  assert.equal(res.code,status)
  if(status===503)assert.ok(JSON.stringify(res.data)===JSON.stringify(expectedFailure),'changed public failure')
  assert.equal(res.headers['Cache-Control'],'private, no-store')
  assert.equal(Object.keys(res.headers).length,status===429?4:3)
  if(status===429)assert.equal(res.headers['Retry-After'],'7')
 }
 return {post,io,expectLogs,calls}
}

test('login POST trusts only one bare Vercel address, emits fixed preview diagnostics once and never falls back',async t=>{
 const {post,calls,expectLogs}=fixture(t)
 await post({'x-forwarded-for':address,'x-real-ip':address})
 await post(Object.create({[forwarded]:address}))
 await post({})
 await post({[forwarded]:[address]})
 await post({[forwarded]:address+','+address})
 await post({[forwarded]:'invalid'})
 await post({[forwarded]:v6+'%zone'})
 assert.deepEqual(calls,[])
 expectLogs('login-post','login-ip-missing','login-ip-multiple','login-ip-invalid')
 await post({[forwarded]:address},401,{...credentials,ip:address})
 assert.deepEqual(calls,[])
 await post({[forwarded]:address},429,JSON.stringify(credentials))
 await post({[forwarded]:v6},429)
 assert.deepEqual(calls,['readiness','attempt','readiness','attempt'])
 expectLogs()
})

test('readiness and attempt HTTP failures have distinct bounded codes with unchanged generic responses',async t=>{
 const {io,post,calls,expectLogs}=fixture(t,{warm:true})
 const valid=io.readiness
 const failure={
  network:()=>{throw Error(sample())},timeout:()=>{throw new DOMException(sample(),'TimeoutError')},
  auth:()=>new Response(sample(),{status:401}),forbidden:()=>new Response(sample(),{status:403}),
  missing:()=>new Response(sample(),{status:404}),
  limited:()=>new Response(sample(),{status:429}),request:()=>new Response(sample(),{status:400}),
  upstream:()=>new Response(sample(),{status:502}),json:()=>new Response('{'),
 }
 const send=()=>post({[forwarded]:address})
 for(const name of ['readiness','attempt']){
  for(const [reason,reject] of Object.entries(failure)){
   if(name==='readiness'&&reason==='auth')continue // exercised alongside GET below
   io[name]=reject
   await send()
   assert.deepEqual(calls.splice(0),name==='readiness'?['readiness']:['readiness','attempt'])
   expectLogs('login-'+name+'-'+reason)
  }
  io[name]=()=>Response.json(name==='readiness'?{...ready,provisioned:false}:{allowed:false})
  await send()
  assert.deepEqual(calls.splice(0),name==='readiness'?['readiness']:['readiness','attempt'])
  expectLogs(name==='readiness'?'login-readiness-closed':'login-attempt-invalid')
  io.readiness=valid
 }
 io.attempt=()=>Response.json({allowed:true,accountId:null,salt:null,hash:null})
 await post({[forwarded]:address},401)
 reportAccountPreview('login-attempt-'+sample())
 expectLogs()
})

test('a successful GET does not cache readiness or suppress a POST failure, and GET errors remain separate',async t=>{
 const {io,post,calls,expectLogs}=fixture(t,{warm:true})
 const get=async()=>{
  const res={setHeader(){},status(n){this.code=n;return this},end(s){this.data=JSON.parse(s)}}
  await world({method:'GET',headers:{}},res)
  assert.equal(res.code,200)
  return res.data.accounts
 }
 assert.equal((await get()).worlds.length,4)
 io.readiness=()=>new Response('',{status:401})
 assert.equal(await get(),undefined)
 await post({[forwarded]:address})
 assert.deepEqual(calls,['readiness','readiness','readiness'])
 expectLogs('rpc-auth','login-readiness-auth')
})

test('production and disabled proxy trust cannot reach RPC or leak login diagnostics',async t=>{
 const {post,calls,expectLogs}=fixture(t)
 process.env.VERCEL_ENV='production'
 await post({[forwarded]:address})
 reportAccountPreview('login-unavailable')
 expectLogs()
 process.env.VERCEL_ENV='preview'
 delete process.env.ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY
 await post({[forwarded]:address})
 expectLogs('proxy-trust-closed')
 assert.deepEqual(calls,[])
})
