import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync} from 'node:crypto'
import {hintRenderNetwork} from '../src/app/session/account-hint-render-network.ts'
import {accountRealtimePreview} from '../server/account-realtime-preview.js'
import {accountPreviewConfig} from '../server/account-preview-rpc.js'
import {issueAccountPreview} from '../server/account-preview-token.js'

// Real timing rules and transport over a fake socket and mocked clock.
const {publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const topic=(seat,generation=1)=>`island-member-v2:preview:dkrc:${seat}:${generation}:00000000-0000-4000-8000-${String(seat+1).padStart(12,'0')}`
const refused=(status,retryAfter)=>Object.assign(Error('Closed'),{status,...(retryAfter?{retryAfter}:{})})
async function harness(t,{seats=()=>[0,1],join=()=>'ok',grant=()=>{},read=()=>true,fresh=false,limits={}}={}){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:1_800_000_000_000})
 const log=[],failures=[],sockets=[],note=(what,detail)=>log.push({what,detail,at:Date.now()})
 let lease={worldId:'dkrc',role:0,generation:1,capacity:5,until:Date.now()+45000}
 const openSocket=()=>{
  const ws={readyState:0,close(){ws.readyState=3},send(raw){
   const m=JSON.parse(raw)
   if(m.event==='access_token')note('token',m.topic)
   if(m.event==='heartbeat')ws.onmessage({data:JSON.stringify({topic:'phoenix',event:'phx_reply',ref:m.ref,payload:{status:'ok'}})})
   if(m.event!=='phx_join')return
   setTimeout(()=>{
    const status=join(m.topic.slice(9),sockets.length)
    note('join',m.topic)
    ws.onmessage({data:JSON.stringify({topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status}})})
   },200)
  }}
  sockets.push(ws);note('socket')
  setTimeout(()=>{ws.readyState=1;ws.onopen()},50)
  return ws
 }
 const net=await hintRenderNetwork({ticket:{worldId:'dkrc',role:0,generation:1,expires:Date.now()+900000},
  connection:{publicKey:publicKey.export({format:'jwk'}),publishableKey:'sb_publishable_localfixture01234567890123456789',serverMediated:true,
   limits:{reads:60,grants:20,renewals:20,messages:1,received:60,reconnects:3,...limits}},
  port:{openSocket,observeFailure:f=>failures.push(f),grant:async()=>{
   note('grant');await grant(Date.now())
   const exp=Math.floor(Date.now()/1000)+20
   return {ok:true,gameReady:false,worldId:'dkrc',role:0,generation:1,writeTopic:topic(0),expires:exp*1000,token:'eyJa.eyJb.c',
    peers:seats(Date.now()).map(s=>typeof s==='number'?{topic:topic(s),seat:s,generation:1,expires:exp}:s)}
  }},
  reader:{stop(){},...(fresh?{refreshExpired:true}:{}),read:async reserve=>{note('read');return read(Date.now(),reserve)?{...lease,until:Date.now()+2000,peers:[]}:null}},
  lease:()=>lease,active:()=>lease.until>Date.now(),onSnapshot(){},onFailure(){},
  renew:async()=>{note('renew');lease={...lease,until:Date.now()+45000};return true}})
 const settle=()=>new Promise(ok=>setImmediate(ok))
 // Advance in small slices so promise continuations run between timers.
 const run=async(ms,each)=>{for(let i=0;i<ms;i+=50){t.mock.timers.tick(50);await settle();await each?.()}}
 const start=async(ms=6000)=>{
  let result
  void net.start().then(v=>{result=v})
  for(let i=0;i<ms&&result===undefined;i+=50)await run(50)
  return result
 }
 const play=ms=>run(ms,async()=>{if(Date.now()%250===0){void net.tick();await settle()}})
 return {net,log,failures,sockets,start,play,count:w=>log.filter(x=>x.what===w).length}
}

test('re-entry waits for the previous 22 second grant quarantine instead of being expelled',async t=>{
 const opened=1_800_000_000_000+21000
 const h=await harness(t,{grant:now=>{if(now<opened)throw refused(409,Math.ceil((opened-now)/1000))}})
 assert.equal(await h.start(30000),true)
 assert.equal(h.count('grant'),2)
 await h.play(40000)
 assert.deepEqual(h.failures,[])
})
test('a peer leaving between the grant and its channel join does not expel the remaining player',async t=>{
 const h=await harness(t,{seats:()=>[0,1,2],join:name=>name===topic(2)?'error':'ok'})
 assert.equal(await h.start(),true)
 await h.play(8000)
 assert.deepEqual(h.failures,[]);assert.equal(h.net.ready(),true)
 assert.equal(h.sockets.length,1)
})
test('own channel refusal still closes, with a bounded number of attempts',async t=>{
 const h=await harness(t,{join:name=>name===topic(0)?'error':'ok'})
 assert.equal(await h.start(),false)
 assert.equal(h.net.ready(),false)
 assert.ok(h.sockets.length<=4);assert.equal(h.failures.length,1)
})
test('a dropped socket recovers in the same lease, then stops at the reconnect limit',async t=>{
 const h=await harness(t,{limits:{reconnects:2}})
 assert.equal(await h.start(),true)
 for(let i=0;i<2;i++){
  h.sockets.at(-1).onclose()
  await h.play(3000)
  assert.deepEqual(h.failures,[]);assert.equal(h.net.ready(),true)
 }
 assert.equal(h.sockets.length,3)
 h.sockets.at(-1).onclose();await h.play(3000)
 assert.deepEqual(h.failures,['reconnect-quota'])
})
test('a new subscription reads its baseline after every join, so movement in the gap is not lost',async t=>{
 let seats=[0,1]
 const h=await harness(t,{seats:()=>seats})
 assert.equal(await h.start(),true)
 seats=[0,1,2]
 await h.play(17000)
 assert.equal(h.sockets.length,2)
 const lastJoin=h.log.findLast(x=>x.what==='join').at
 assert.ok(h.log.some(x=>x.what==='read'&&x.at>=lastJoin&&x.at<lastJoin+1500))
})
test('one lost grant or snapshot reply is retried; repeated failure and a refusal still close',async t=>{
 await t.test('one of each',async t=>{
  let grants=0,reads=0
  const h=await harness(t,{grant:()=>{if(++grants===2)throw Error('timeout')},read:()=>++reads!==2})
  assert.equal(await h.start(),true)
  await h.play(35000)
  assert.deepEqual(h.failures,[]);assert.ok(reads>=3)
 })
 await t.test('snapshots never return',async t=>{
  let ok=true
  const h=await harness(t,{read:()=>ok})
  assert.equal(await h.start(),true);ok=false
  await h.play(25000)
  assert.deepEqual(h.failures,['snapshot'])
 })
 await t.test('session refused',async t=>{
  let ok=true
  const h=await harness(t,{grant:()=>{if(!ok)throw refused(401)}})
  assert.equal(await h.start(),true);ok=false
  const before=h.count('grant')
  await h.play(20000)
  assert.deepEqual(h.failures,['grant']);assert.equal(h.count('grant'),before+1)
 })
})
test('a fresh reread of a late snapshot and the retry after it share one read budget',async t=>{
 // Each failing read also uses its reread, as the local game reader does.
 for(const [reads,failure] of [[60,[]],[4,['snapshot']]])await t.test(`${reads} reads`,async t=>{
  let late=0,calls=0,spent=0
  const h=await harness(t,{fresh:true,limits:{reads},read:(_,reserve)=>{
   calls++;spent++
   if(calls===1||late++>=2)return true
   if(reserve())spent++
   return false
  }})
  assert.equal(await h.start(),true)
  await h.play(18000)
  assert.deepEqual(h.failures,failure);assert.ok(spent<=reads);assert.ok(late>=2)
 })
})
test('an expired peer ticket is left out; an expired own ticket still refuses the whole grant',async t=>{
 const now=Math.floor(Date.now()/1000)
 await t.test('client',async t=>{
  const h=await harness(t,{seats:at=>[0,1,{topic:topic(2),seat:2,generation:1,expires:Math.floor(at/1000)}]})
  assert.equal(await h.start(),true)
  assert.ok(!h.log.some(x=>x.what==='join'&&x.detail.endsWith(topic(2))))
 })
 await t.test('server',async()=>{
  const env={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
   ISLAND_ACCOUNT_PREVIEW_URL:'https://mlmbhuvndgqysjeqlehm.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:'ab'.repeat(32),
   ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+'f'.repeat(32),ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',
   ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:'fixture-only-'+'x'.repeat(48)}
  const config=accountPreviewConfig(env),accountId='00000000-0000-4000-8000-00000000000a',nonce='00000000-0000-4000-8000-00000000000b'
  const header='Bearer '+issueAccountPreview(config,{accountId,worldId:'dkrc',role:0,nonce,expires:(now+600)*1000,generation:1})
  const ask=(own,peer)=>accountRealtimePreview(config,async name=>name==='readiness'?{provisioned:true,gameReady:false,accounts:9,memberships:15,worlds:4}:
   {ok:true,writeTopic:topic(0),peers:[{topic:topic(0),seat:0,generation:1,expires:own},{topic:topic(1),seat:1,generation:1,expires:peer}],
    claims:{sub:accountId,role:'authenticated',aud:'authenticated',island_rt_version:'2',island_rt_env:'preview',island_rt_world:'dkrc',
     island_rt_seat:0,island_rt_generation:1,island_rt_ticket:topic(0).split(':').at(-1),exp:own}},
   {op:'account-realtime'},header,{env,clock:()=>now*1000})
  const r=await ask(now+20,now)
  assert.equal(r.status,200);assert.deepEqual(r.data.peers.map(p=>p.seat),[0])
  assert.equal((await ask(now+20,now+9)).data.peers.length,2)
  assert.equal((await ask(now,now+9)).status,503)
 })
})
