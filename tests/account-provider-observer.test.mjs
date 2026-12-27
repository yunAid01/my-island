import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {accountPreview} from '../server/account-preview.js'
import {accountPreviewConfig,AccountRpcError} from '../server/account-preview-rpc.js'
import {accountRealtimePreview} from '../server/account-realtime-preview.js'
import {verifyAccountPreview} from '../server/account-preview-token.js'
import {accountProfileTransaction} from '../server/account-profile-store.js'
import {initialAccountProfile,splitAccountProfile} from '../server/account-profile-fields.js'
import {passwordRecord} from '../tools/pilots/account-admission/credentials.mjs'
import {openAccountProviderObserver} from '../src/app/network/account-provider-observer.mjs'
const origin='https://mlmbhuvndgqysjeqlehm.supabase.co'
const env={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',ISLAND_ACCOUNT_PREVIEW_URL:origin,
 ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(24).toString('base64url'),
 ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:randomBytes(32).toString('hex')}
const config=accountPreviewConfig(env),password=randomBytes(24).toString('base64url'),record=await passwordRecord(password),accountId=randomUUID()
const profile=splitAccountProfile(initialAccountProfile(0),0),ready={provisioned:true,accounts:9,memberships:15,worlds:4,gameReady:false}
const peerId=randomUUID(),selfId=randomUUID(),topic=(seat,id)=>'island-member-v2:preview:dkrc:'+seat+':1:'+id
const body={zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
function fixture(){
 let now=Date.now(),nonce,active=false,missing=false,wrongGrant=false
 const calls=[],sockets=[],poses=[]
 const rpc=async(op,args)=>{
  calls.push(op)
  if(op==='readiness')return ready
  if(op==='login_attempt')return {allowed:true,accountId,salt:record.salt.toString('hex'),hash:record.hash.toString('hex')}
  if(op==='session'){if(args.p_world!=='dkrc')throw new AccountRpcError('denied');nonce=args.p_nonce;return {world:'dkrc',seat:4,expires:new Date(now+900000).toISOString()}}
  assert.equal(args.p_nonce,nonce)
  if(op==='lease'){
   if(args.p_operation==='claim')active=true
   if(args.p_operation==='release'){active=false;return {ok:true}}
   return active?{ok:true,world:'dkrc',seat:4,generation:1,until:new Date(now+45000).toISOString()}:{ok:false}
  }
  if(op==='read')return {identity:{accountId,worldId:'dkrc',role:4},assets:{state:missing?null:profile.assets,revision:1},estate:{state:profile.estate,revision:1}}
  if(op==='rt_grant'){
   const exp=Math.floor(now/1000)+18,writeTopic=topic(4,selfId)
   return {ok:true,writeTopic,peers:[{topic:topic(0,peerId),seat:0,generation:1,expires:exp},{topic:writeTopic,seat:4,generation:1,expires:exp}],claims:{sub:accountId,role:'authenticated',aud:'authenticated',island_rt_version:'2',island_rt_env:'preview',island_rt_world:wrongGrant?'boksul':'dkrc',island_rt_seat:4,island_rt_generation:1,island_rt_ticket:selfId,exp}}
  }
  assert.fail('No writes allowed: '+op)
 }
 const adapter=accountPreview(config,rpc,()=>now)
 const login=()=>adapter.login({op:'account-login',worldId:'dkrc',loginId:'fixture',password},'203.0.113.1')
 const send=async(url,init)=>{
  assert.equal(init.cache,'no-store');assert.equal(init.redirect,'error')
  const m=verifyAccountPreview(init.headers.Authorization,config,now),b=JSON.parse(init.body);if(!m)return new Response('',{status:401})
  let r
  if(url==='/api/profile'){assert.equal(b.op,'load-existing');r=await accountProfileTransaction(m,b,rpc);if(r.status===200)r.data={...r.data,worldId:m.worldId}}
  else if(b.op==='account-realtime')r=await accountRealtimePreview(config,rpc,b,init.headers.Authorization,{env,clock:()=>now})
  else r=await adapter.session(b,init.headers.Authorization)
  return new Response(JSON.stringify(r.data??{}),{status:r.status})
 }
 function openSocket(url){
  const ws={url,readyState:0,frames:[],send(data){this.frames.push(JSON.parse(data))},close(){this.readyState=3;this.onclose?.()},open(){this.readyState=1;this.onopen()},receive(data){this.onmessage?.({data:JSON.stringify(data)})}}
  sockets.push(ws);return ws
 }
 const open=t=>openAccountProviderObserver(t,{publishableKey:'sb_publishable_'+randomBytes(24).toString('base64url'),onPose:p=>poses.push(p),send,openSocket,clock:()=>now})
 return {login,open,sockets,poses,calls,advance:ms=>now+=ms,missing:()=>missing=true,wrong:()=>wrongGrant=true}
}
function join(ws){ws.open();for(const f of ws.frames.filter(f=>f.event==='phx_join'))ws.receive({topic:f.topic,event:'phx_reply',ref:f.ref,payload:{status:'ok'}})}
const deliver=(ws,t,serial)=>ws.receive({topic:'realtime:'+t,event:'broadcast',payload:{event:'pose',payload:{serial,body}}})
test('actual password ticket reads existing profile, renews lease, installs signed private grant; receives only provider-topic poses',async()=>{
 const f=fixture(),{data}=await f.login(),observer=await f.open(data),ws=f.sockets[0]
 assert.equal(observer.kind,'provider-observer-not-game-ready');assert(!observer.ready());assert(!await observer.refresh());join(ws);assert(observer.ready())
 assert.equal(ws.frames.length,2);for(const fr of ws.frames){assert.equal(fr.payload.config.private,true);assert(!ws.url.includes(fr.payload.access_token))}
 assert(!Object.hasOwn(observer,'publish'));assert(!Object.hasOwn(observer,'snapshot'));assert(!Object.hasOwn(observer,'acknowledge'))
 deliver(ws,topic(0,peerId),1);deliver(ws,topic(0,peerId),1);deliver(ws,topic(0,randomUUID()),2)
 assert.deepEqual(f.poses,[{role:0,generation:1,serial:1,body}])
 f.advance(8000);assert(await observer.refresh());assert.equal(ws.readyState,3);const next=f.sockets[1];join(next)
 deliver(ws,topic(0,peerId),2);deliver(next,topic(0,peerId),2);assert.equal(f.poses.length,2)
 f.advance(20000);assert(!(await observer.tick()));assert.equal(next.readyState,3);assert(!observer.ready());assert(!f.calls.includes('commit'))
})
test('missing canonical record or forged grant fails before socket or renderer, no invented wallet/peers',async()=>{
 for(const flag of ['missing','wrong']){const f=fixture(),{data}=await f.login();f[flag]();await assert.rejects(f.open(data));assert.equal(f.sockets.length,0);assert(!f.calls.includes('commit'))}
})
