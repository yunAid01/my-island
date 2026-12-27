import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {accountPreview,accountPreviewOperation} from '../server/account-preview.js'
import {accountPreviewConfig,accountPreviewRpc,AccountRpcError} from '../server/account-preview-rpc.js'
import {verifyAccountPreview} from '../server/account-preview-token.js'
import {passwordRecord} from '../tools/pilots/account-admission/credentials.mjs'
import {verifyProfile} from '../server/profile-token.js'
import {verifyWorldSession} from '../server/world-membership.js'
import world from '../api/world.js'

const env=()=>({VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url')})
const config=accountPreviewConfig(env())
const ready={accounts:9,memberships:15,worlds:4,provisioned:true,gameReady:false}
const password=randomBytes(24).toString('base64url'),record=await passwordRecord(password),id=randomUUID(),now=Date.now()
function fixture(){
 let issued,active=false,rate=true
 const calls=[]
 const adapter=accountPreview(config,async(name,args)=>{
  calls.push({name,args})
  if(name==='readiness')return ready
  if(name==='login_attempt')return rate?args.p_login==='fixture_fifth'?{allowed:true,accountId:id,salt:record.salt.toString('hex'),hash:record.hash.toString('hex')}:
   {allowed:true,accountId:null,salt:null,hash:null}:{allowed:false,retryAfter:280}
  if(name==='session'){
   if(args.p_world!=='dkrc')throw new AccountRpcError('denied')
   assert.equal(args.p_account,id);issued=args.p_nonce;return {world:args.p_world,seat:4,expires:new Date(now+900000).toISOString()}
  }
  if(name==='lease'){
   assert.equal(args.p_nonce,issued)
   if(args.p_operation==='claim'){if(active)return {ok:false};active=true}
   if(args.p_operation==='release'){active=false;return {ok:true}}
   if(!active)return {ok:false}
   return {ok:true,world:'dkrc',seat:4,generation:9,until:new Date(now+45000).toISOString()}
  }
  throw Error('Unexpected RPC')
 },()=>now)
 return {adapter,calls,throttle:()=>rate=false}
}
const login=(a,extra={})=>a.login({op:'account-login',worldId:'dkrc',loginId:'fixture_fifth',password,...extra},'203.0.113.7')

test('strict preview config refuses production, absent proxy trust, legacy host/key, redirects and non-secret keys',()=>{
 const values=env()
 for(const extra of [{VERCEL_ENV:'production'},{VERCEL_ENV:'test'},{VERCEL:'0'},{ISLAND_ACCOUNT_PREVIEW:'0'},{ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'0'},
  {ISLAND_ACCOUNT_PREVIEW_URL:'https://ohluxikhsosbldkoneft.supabase.co'},{ISLAND_ACCOUNT_PREVIEW_URL:'http://abcdefghijklmnopqrst.supabase.co'},
  {ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co/path'},{ISLAND_ACCOUNT_PREVIEW_URL:'https://user@abcdefghijklmnopqrst.supabase.co'},
  {ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_publishable_publickey'},{ISLAND_SAVE_KEY:values.ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY}])
  assert.equal(accountPreviewConfig({...values,...extra}),null)
 assert.ok(accountPreviewConfig(values))
})
test('RPC only permits named draft functions and secret apikey header, never redirects or legacy URLs',async()=>{
 const calls=[]
 const rpc=accountPreviewRpc(config,async(url,init)=>{
  calls.push({url,init});return {ok:true,json:async()=>ready}
 })
 assert.deepEqual(await rpc('readiness'),ready)
 assert.equal(calls[0].url,config.origin+'/rest/v1/rpc/island_account_readiness_draft')
 assert.equal(calls[0].init.headers.apikey,config.serviceKey)
 assert.equal(calls[0].init.headers.Authorization,undefined)
 assert.equal(calls[0].init.redirect,'error')
 await assert.rejects(rpc('island_profile_v1'))
 assert.equal(calls.length,1)
 assert.throws(()=>accountPreviewRpc({...config,origin:'https://ohluxikhsosbldkoneft.supabase.co'}))
})
test('fifth seat obtains distinct signed account token from canonical DB claim, not a game bundle',async()=>{
 const {adapter,calls}=fixture()
 assert.deepEqual((await adapter.status())?.worlds.map(w=>Object.keys(w).sort()),Array.from({length:4},()=>['id','label','theme']))
 const result=await login(adapter)
 assert.equal(result.status,200);assert.equal(result.data.role,4);assert.equal(result.data.gameReady,false)
 assert.deepEqual(Object.keys(result.data).sort(),['expires','gameReady','generation','ok','role','token','worldId'])
 const h='Bearer '+result.data.token,m=verifyAccountPreview(h,config,now)
 assert.deepEqual(m,{accountId:id,worldId:'dkrc',role:4,nonce:calls.find(c=>c.name==='session').args.p_nonce,expires:now+900000,generation:9})
 assert.equal(verifyAccountPreview(h,{...config,origin:'https://zzzzzzzzzzzzzzzzzzzz.supabase.co'},now),null)
 assert.equal(verifyAccountPreview(h,config,now+900000),null)
 assert.equal(verifyProfile(h,'00'.repeat(32)),null);assert.equal(verifyWorldSession(h,'00'.repeat(32),'preview'),null)
 const [prefix,,signature]=result.data.token.split('.'),edited={...m,role:0,worldId:'boksul'}
 assert.equal(verifyAccountPreview('Bearer '+[prefix,Buffer.from(JSON.stringify(edited)).toString('base64url'),signature].join('.'),config,now),null)
 const attempt=calls.find(c=>c.name==='login_attempt').args
 assert.match(attempt.p_client_hash,/^[0-9a-f]{64}$/);assert.ok(!JSON.stringify(calls).includes(password))
 assert.equal((await adapter.session({op:'account-renew'},h)).status,200)
 assert.equal((await adapter.session({op:'account-release'},h)).status,200)
 assert.equal((await adapter.session({op:'account-renew'},h)).status,409)
})
test('invalid credentials use generic denial, bounded hashing gate precedes session issuance; extra role or IP field denied',async()=>{
 const {adapter,calls,throttle}=fixture()
 const unknown=await login(adapter,{loginId:'unknown'}),wrong=await login(adapter,{password:'wrong-password-12345678'})
 assert.deepEqual(unknown,wrong);assert.equal(wrong.status,401)
 assert.deepEqual(await login(adapter,{worldId:'boksul'}),wrong)
 assert.equal((await login(adapter,{role:4})).status,401)
 assert.equal((await adapter.login({op:'account-login',worldId:'dkrc',loginId:'fixture_fifth',password},'spoof, 203.0.113.7')).status,503)
 const n=calls.filter(c=>c.name==='session').length
 throttle();assert.equal((await login(adapter)).status,429)
 assert.equal(calls.filter(c=>c.name==='session').length,n)
 assert.equal(accountPreviewOperation('{"op":"renew"}'),null)
 assert.deepEqual(accountPreviewOperation('{"op":"account-release"}'),{op:'account-release'})
})
test('legacy world API response is unchanged without explicit preview configuration; account route refuses production',async()=>{
 const before={...process.env}
 const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v;return this},status(n){this.code=n;return this},end(body){this.body=body;return this}})
 try{
  process.env.VERCEL_ENV='production';process.env.ISLAND_ACCOUNT_PREVIEW='1'
  let res=response();await world({method:'GET',headers:{}},res)
  assert.deepEqual(JSON.parse(res.body),{pilot:false})
  res=response();await world({method:'POST',headers:{},body:{op:'account-login',worldId:'dkrc',loginId:'fixture_fifth',password}},res)
  assert.equal(res.code,503);assert.equal(res.headers['Cache-Control'],'private, no-store')
  assert.ok(!res.body.includes(password)&&!res.body.includes('token'))
  assert.throws(()=>accountPreview(config,async()=>ready))
 }finally{
  for(const key of ['VERCEL_ENV','ISLAND_ACCOUNT_PREVIEW'])if(before[key]===undefined)delete process.env[key];else process.env[key]=before[key]
 }
})

test('configured preview HTTP route exposes safe catalog and account session only; no credential headers leak',async()=>{
 const values=env(),before=Object.fromEntries(Object.keys(values).map(k=>[k,process.env[k]])),originalFetch=globalThis.fetch
 const res=()=>({headers:{},setHeader(k,v){this.headers[k]=v;return this},status(n){this.code=n;return this},end(body){this.body=body;return this}})
 let nonce
 try{
  Object.assign(process.env,values)
  globalThis.fetch=async(url,init)=>{
   assert.ok(url.startsWith(values.ISLAND_ACCOUNT_PREVIEW_URL+'/rest/v1/rpc/'))
   assert.equal(init.headers.apikey,values.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY)
   const args=JSON.parse(init.body)
   const name=url.split('island_account_').at(-1).replace('_draft','')
   let result
   if(name==='readiness')result=ready
   else if(name==='login_attempt'){assert.match(args.p_client_hash,/^[0-9a-f]{64}$/);result={allowed:true,accountId:id,salt:record.salt.toString('hex'),hash:record.hash.toString('hex')}}
   else if(name==='session'){nonce=args.p_nonce;result={world:'dkrc',seat:4,expires:new Date(Date.now()+900000).toISOString()}}
   else if(name==='lease'){assert.equal(args.p_nonce,nonce);result={ok:true,world:'dkrc',seat:4,generation:1}}
   else throw Error('Unexpected RPC')
   return {ok:true,json:async()=>result}
  }
  let r=res();await world({method:'GET',headers:{}},r)
  const catalog=JSON.parse(r.body).accounts
  assert.equal(catalog.gameReady,false);assert.equal(catalog.worlds.length,4)
  assert.ok(!r.body.includes('fixture_fifth')&&!r.body.includes('seoyeon'))
  r=res();await world({method:'POST',headers:{'x-vercel-forwarded-for':'203.0.113.7'},
   body:{op:'account-login',worldId:'dkrc',loginId:'fixture_fifth',password}},r)
  assert.equal(r.code,200)
  const result=JSON.parse(r.body)
  assert.equal(result.role,4);assert.equal(result.gameReady,false)
  assert.ok(verifyAccountPreview('Bearer '+result.token,accountPreviewConfig(values)))
  assert.ok(!r.body.includes(password)&&!r.body.includes(values.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY)&&!r.body.includes(record.hash.toString('hex')))
  assert.deepEqual(Object.keys(r.headers).sort(),['Cache-Control','Content-Type','X-Content-Type-Options'])
 }finally{
  globalThis.fetch=originalFetch
  for(const [k,v] of Object.entries(before))if(v===undefined)delete process.env[k];else process.env[k]=v
 }
})
