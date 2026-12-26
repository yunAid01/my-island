import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID,createHmac} from 'node:crypto'
import {accountPreviewConfig,AccountRpcError} from '../server/account-preview-rpc.js'
import {issueAccountPreview} from '../server/account-preview-token.js'
import {accountRealtimePreview,accountRealtimeKey} from '../server/account-realtime-preview.js'
import {accountRealtimeTransport} from '../tools/pilots/account-admission/postgres/realtime-transport.mjs'
const now=Date.now(),epoch=Math.floor(now/1000),origin='https://mlmbhuvndgqysjeqlehm.supabase.co'
const env={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',ISLAND_ACCOUNT_PREVIEW_URL:origin,
 ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url'),
 ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:randomBytes(48).toString('base64url')}
const config=accountPreviewConfig(env),m={accountId:randomUUID(),worldId:'dkrc',role:4,nonce:randomUUID(),expires:now+100000,generation:2}
const header='Bearer '+issueAccountPreview(config,m,now),ticket=randomUUID(),peerId=randomUUID(),exp=epoch+20
const topic=(seat,id,world='dkrc',g=2)=>'island-member-v2:preview:'+world+':'+seat+':'+g+':'+id
const writeTopic=topic(4,ticket),peerTopic=topic(0,peerId)
const claims={sub:m.accountId,role:'authenticated',aud:'authenticated',island_rt_version:'2',island_rt_env:'preview',island_rt_world:'dkrc',island_rt_seat:4,island_rt_generation:2,island_rt_ticket:ticket,exp}
const good={ok:true,writeTopic,peers:[{topic:peerTopic,seat:0,generation:2,expires:exp},{topic:writeTopic,seat:4,generation:2,expires:exp}],claims}
const ready={provisioned:true,gameReady:false,accounts:9,memberships:15,worlds:4}
const body={zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
const run=(grant=good,options={})=>accountRealtimePreview(config,async(name,args)=>{
 if(name==='readiness')return options.readiness??ready
 assert.equal(name,'rt_grant');assert.deepEqual(args,{p_nonce:m.nonce,p_generation:m.generation})
 if(grant instanceof Error)throw grant
 return grant
 },options.body??{op:'account-realtime'},options.header??header,{env:options.env??env,clock:()=>now})
test('staging-only key refuses absent proof, production, other host, reused secrets, malformed secret',()=>{
 for(const e of [{VERCEL_ENV:'production'},{ISLAND_ACCOUNT_REALTIME_PREVIEW:'0'},{ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'0'},
 {ISLAND_ACCOUNT_REALTIME_JWT_SECRET:config.signingKey},{ISLAND_ACCOUNT_REALTIME_JWT_SECRET:config.serviceKey},
 {ISLAND_WORLD_JWT_SECRET:env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET},{ISLAND_ACCOUNT_REALTIME_JWT_SECRET:'short'}])assert.equal(accountRealtimeKey(config,{...env,...e}),null)
 assert.equal(accountRealtimeKey({...config,origin:'https://ohluxikhsosbldkoneft.supabase.co'},env),null)
 assert.equal(accountRealtimeKey(config,env),env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET)
})
test('grant signs strict canonical claims only, never returns nonce or service keys; failure is closed',async()=>{
 const r=await run();assert.equal(r.status,200);assert.equal(r.data.role,4);assert.equal(r.data.gameReady,false)
 const [h,p,s]=r.data.token.split('.');assert.equal(s,createHmac('sha256',env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET).update(h+'.'+p).digest('base64url'))
 assert.deepEqual(JSON.parse(Buffer.from(p,'base64url')),{...claims,iat:epoch})
 assert(!JSON.stringify(r).includes(m.nonce));assert(!JSON.stringify(r).includes(config.serviceKey))
 for(const override of [{role:'service_role'},{sub:randomUUID()},{island_rt_world:'healing'},{island_rt_seat:0},{island_rt_generation:3},{exp:epoch+60},{admin:true}])
  assert.equal((await run({...good,claims:{...claims,...override}})).status,503)
 for(const peers of [[good.peers[0]],[...good.peers,good.peers[0]],[{...good.peers[0],topic:topic(0,peerId,'boksul')},good.peers[1]]])
  assert.equal((await run({...good,peers})).status,503)
 assert.equal((await run(good,{readiness:{...ready,accounts:8}})).status,503)
 assert.equal((await run(good,{body:{op:'account-realtime',role:0}})).status,400)
 assert.equal((await run(good,{header:'Bearer forged'})).status,401)
 assert.equal((await run(new AccountRpcError('denied'))).status,401)
 assert.deepEqual((await run({ok:false,waitUntilEpoch:epoch+10})).data.retryAfter,10)
 assert.equal((await run({ok:false,renewLease:true})).data.renewLease,true)
})
function transportFixture(){
 let time=now
 const sockets=[],poses=[]
 const tx=accountRealtimeTransport({worldId:'dkrc',role:4,generation:2,origin,publishableKey:'sb_publishable_'+randomBytes(32).toString('base64url'),clock:()=>time,onPose:p=>poses.push(p),
 openSocket(url){const ws={url,readyState:0,frames:[],send(data){this.frames.push(JSON.parse(data))},close(){this.readyState=3;this.onclose?.()},open(){this.readyState=1;this.onopen()},receive(data){this.onmessage?.({data:JSON.stringify(data)})}};sockets.push(ws);return ws}})
 return {tx,sockets,poses,advance:n=>time+=n}
}
const joinReplies=ws=>{ws.open();for(const f of ws.frames.filter(f=>f.event==='phx_join'))ws.receive({topic:f.topic,event:'phx_reply',ref:f.ref,payload:{status:'ok'}})}
const deliver=(ws,t,serial,extra={})=>ws.receive({topic:'realtime:'+t,event:'broadcast',payload:{event:'pose',payload:{serial,body,...extra}}})
test('private socket joins only manifest topics; provider channel binds identity, replays and stale old socket ignored',async()=>{
 const {tx,sockets,poses,advance}=transportFixture(),gift=(await run()).data
 assert(tx.install(gift));assert(!tx.publish(body));const ws=sockets[0];joinReplies(ws)
 assert(tx.ready());assert.equal(ws.frames.filter(f=>f.event==='phx_join').length,2)
 for(const f of ws.frames){assert.equal(f.payload.config.private,true);assert.equal(f.payload.config.presence.enabled,false);assert.equal(f.payload.access_token,gift.token)}
 assert(!ws.url.includes(gift.token));assert(tx.publish(body));assert(!tx.publish(body))
 assert.equal(ws.frames.at(-1).topic,'realtime:'+writeTopic)
 assert.deepEqual(Object.keys(ws.frames.at(-1).payload.payload).sort(),['body','serial'])
 deliver(ws,peerTopic,1,{role:3});deliver(ws,peerTopic,1);deliver(ws,peerTopic,1);deliver(ws,topic(0,peerId,'boksul'),2)
 assert.deepEqual(poses,[{role:0,generation:2,serial:1,body}])
 advance(500);assert(tx.publish(body))
 assert(tx.install(gift));assert.equal(ws.readyState,3);const next=sockets[1];joinReplies(next)
 deliver(ws,peerTopic,2);deliver(next,peerTopic,1);deliver(next,peerTopic,2)
 assert.equal(poses.length,2);assert.equal(poses.at(-1).serial,2)
 advance(20_000);tx.tick();assert(!tx.ready());assert.equal(next.readyState,3);assert(!tx.publish(body))
})
test('invalid manifest and provider channel error disconnect without public fallback, stop forbids reconnect',async()=>{
 const {tx,sockets}=transportFixture(),gift=(await run()).data
 assert(tx.install(gift));joinReplies(sockets[0]);assert(tx.ready())
 assert(!tx.install({...gift,worldId:'boksul'}));assert.equal(sockets[0].readyState,3)
 assert(tx.install(gift));joinReplies(sockets[1]);sockets[1].receive({topic:'realtime:'+writeTopic,event:'phx_error'})
 assert(!tx.ready());assert.equal(sockets[1].readyState,3)
 tx.stop();assert(!tx.install(gift));assert.equal(sockets.length,2)
})
