import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {accountPreview,accountPreviewOperation} from '../server/account-preview.js'
import {AccountRpcError} from '../server/account-preview-rpc.js'
import {accountRendererConfig,accountRendererHandler} from '../server/account-renderer-preview.js'
import {passwordRecord} from '../tools/pilots/account-admission/credentials.mjs'
import {initialAccountProfile,splitAccountProfile} from '../server/account-profile-fields.js'
import {buildAccountRenderer} from '../tools/account-renderer-bundle.mjs'
import {verifyPublicAdmission} from '../tools/public-admission.mjs'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import world from '../api/world.js'

const env={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:'https://mlmbhuvndgqysjeqlehm.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url'),ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',
 ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_RENDERER_PREVIEW:'1',ISLAND_ACCOUNT_RENDERER_ADAPTER_PROVEN:'1'}
const config=accountRendererConfig(env)
const ready={provisioned:true,accounts:9,memberships:15,worlds:4,gameReady:false}
const password=randomBytes(24).toString('base64url'),record=await passwordRecord(password),accountId=randomUUID()
const code=await buildAccountRenderer()
function fixture(){
 let now=Date.now(),nonce,active=false,missing=false,badIdentity=false,badGeneration=false,reads=0
 const profile=splitAccountProfile(initialAccountProfile(0),0)
 const rpc=async (op,args)=>{
  if(op==='readiness')return ready
  if(op==='login_attempt')return {allowed:true,accountId,salt:record.salt.toString('hex'),hash:record.hash.toString('hex')}
  if(op==='session'){
   if(args.p_world!=='dkrc')throw new AccountRpcError('denied')
   nonce=args.p_nonce;return {world:'dkrc',seat:4,expires:new Date(now+900000).toISOString()}
  }
  assert.equal(args.p_nonce,nonce)
  if(op==='read')return {identity:{accountId,worldId:badIdentity?'boksul':'dkrc',role:4},assets:{state:missing?null:profile.assets,revision:1},estate:{state:profile.estate,revision:1}}
  if(op==='lease'){
   if(args.p_operation==='claim')active=true
   if(args.p_operation==='release')active=false
   return active?{ok:true,world:'dkrc',seat:4,generation:badGeneration?2:1,until:new Date(now+30000).toISOString()}:{ok:false}
  }
  assert.fail('unexpected write or RPC '+op)
 }
 const adapter=accountPreview(config,rpc,()=>now)
 const handler=accountRendererHandler({config:()=>config,rpc:()=>rpc,env:()=>env,clock:()=>now,read:async()=>{reads++;return code}})
 const login=extra=>adapter.login({op:'account-login',worldId:'dkrc',loginId:'fixture',password,...extra},'203.0.113.21')
 async function request(token,body={op:'account-renderer'},method='POST'){
  const result={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(body){this.body=body}}
  await handler({method,headers:{authorization:token?'Bearer '+token:undefined}},result,body);return result
 }
 return {login,request,reads:()=>reads,expire:()=>now+=900001,release:()=>active=false,missing:()=>missing=true,badIdentity:()=>badIdentity=true,badGeneration:()=>badGeneration=true}
}
test('renderer gate is independently default off and restricted to vetted staging provider',()=>{
 assert.ok(config)
 for(const extra of [{VERCEL_ENV:'production'},{ISLAND_ACCOUNT_RENDERER_PREVIEW:'0'},{ISLAND_ACCOUNT_RENDERER_ADAPTER_PROVEN:'0'},
  {ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'0'},{ISLAND_ACCOUNT_REALTIME_PREVIEW:'0'},{ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co'}])assert.equal(accountRendererConfig({...env,...extra}),null)
 assert.deepEqual(accountPreviewOperation('{"op":"account-renderer"}'),{op:'account-renderer'})
})
test('actual world route defaults closed without touching private file',async()=>{
 const res={setHeader(){},status(n){this.code=n;return this},end(body){this.body=body}}
 await world({method:'POST',headers:{},body:{op:'account-renderer'}},res)
 assert.equal(res.code,503);assert.equal(res.body,undefined)
})
test('real scrypt login, nonmember, missing token, stale lease and expiry cannot serve private ESM',async()=>{
 const f=fixture()
 assert.equal((await f.login({password:'not-the-real-password'})).status,401)
 assert.equal((await f.login({worldId:'boksul'})).status,401)
 const result=await f.login();assert.equal(result.status,200);assert.equal(result.data.gameReady,false)
 const token=result.data.token
 assert.equal((await f.request()).code,401);assert.equal((await f.request(token+'x')).code,401)
 assert.equal((await f.request(token,{op:'account-renderer',worldId:'boksul'})).code,400)
 assert.equal((await f.request(token,undefined,'GET')).code,405)
 assert.equal(f.reads(),0)
 const r=await f.request(token);assert.equal(r.code,200);assert.equal(r.body,code);assert.equal(r.headers['Cache-Control'],'private, no-store');assert.equal(r.headers['Content-Type'],'text/javascript; charset=utf-8')
 f.release();assert.equal((await f.request(token)).code,409)
 f.expire();assert.equal((await f.request(token)).code,401);assert.equal(f.reads(),1)
})
test('existing canonical profile and exact generation are required, no auto-creating wallets',async()=>{
 for(const [fail,status] of [['missing',409],['badIdentity',401],['badGeneration',409]]){
  const f=fixture(),r=await f.login();f[fail]();assert.equal((await f.request(r.data.token)).code,status);assert.equal(f.reads(),0)
 }
})
test('actual standalone renderer bundle exports open; public admission rejects leaked module or file',async()=>{
 const source=code.toString()
 assert.ok(code.length>500000);assert.match(source.slice(source.lastIndexOf('export{')),/^export\{[^}]* as open(?:,|\})/)
 const dir=await mkdtemp(join(tmpdir(),'account-renderer-'))
 try{
  const page=Buffer.from(`<input id="pass"><script>fetch('/api/game')</script>`)
  await writeFile(join(dir,'index.html'),page);await verifyPublicAdmission(dir,Buffer.from('private legacy'),[code])
  await writeFile(join(dir,'index.html'),Buffer.concat([page,code]));await assert.rejects(verifyPublicAdmission(dir,Buffer.from('private legacy'),[code]))
  await writeFile(join(dir,'index.html'),page);await writeFile(join(dir,'account-preview.txt'),code)
  await assert.rejects(verifyPublicAdmission(dir,Buffer.from('private legacy'),[code]))
 }finally{await rm(dir,{recursive:true,force:true})}
})
