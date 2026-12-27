import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {generateKeyPairSync,randomBytes} from 'node:crypto'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {localRealtimeSocket} from '../account-realtime-proof/socket.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {checkpointProofAuthority} from '../../../server/account-movement/checkpoint-proof.mjs'
import {accountServerHintRuntime} from '../../../server/account-movement/server-hint-runtime.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true,realtimePilot:true,quotaPilot:true,serverHintPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_QUOTA_PILOT:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1',ISLAND_ACCOUNT_SERVER_HINT_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const proof=checkpointProofAuthority({handle:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),verify:f.verify,privateKey,hintOnly:true,env})
const calls={rpc:0,combinedReads:0,sender:0,rest:0,success:0};let scenario='success',lastClaim,revokedHeader,socket
const config={mode:'preview',origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',serviceKey:'sb_secret_'+randomBytes(32).toString('hex')}
const runtime=()=>accountServerHintRuntime({verify:f.verify,proof:proof.move,grant:f.realtimeGrant,config,env,mode:'synthetic',
 rpc:async(name,args)=>{
  calls.rpc++;if(name==='quota_peers')calls.combinedReads++
  if(name==='hint_sender'){
   calls.sender++;lastClaim=args
   if(scenario==='expire')await new Promise(r=>setTimeout(r,2100))
   if(scenario==='revoke')await f.adapter.session({op:'account-release'},revokedHeader)
  }
  return f.serverHintRpc(name,args)
 },
 request:async(url,init)=>{
  calls.rest++;const u=new URL(url);assert.equal(u.origin,config.origin);assert.equal(u.search,'?private=true');assert.equal(init.headers.apikey,config.serviceKey);assert.equal(init.redirect,'error')
  assert.equal(init.method,'POST');const parts=u.pathname.split('/');assert.equal(parts.slice(1,5).join('/'),'realtime/v1/api/broadcast');assert.equal(parts[6],'events');assert.equal(parts[7],'checkpoint-hint');const m={topic:decodeURIComponent(parts[5]),event:'checkpoint-hint',payload:JSON.parse(init.body)};assert.match(m.topic,/^island-member-v2:preview:dkrc:1:1:/)
  assert.deepEqual(Object.keys(JSON.parse(Buffer.from(m.payload.payload,'base64url').toString())).sort(),['expires','issued','serial','v'])
  if(scenario==='fail')return new Response('',{status:503})
  await socket.serverBroadcast(m.topic,{type:'broadcast',event:m.event,payload:m.payload});calls.success++
  return new Response('',{status:202})
 }})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-server-hints/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,
 domainPilot:{checkpointRealtime:true,peerObservation:true,publicKey:proof.publicKey,move:(h,c)=>runtime().move(h,c),peers:(h,c)=>runtime().peers(h,c),grant:h=>runtime().grant(h)}})
socket=localRealtimeSocket(server,f.authorizeRealtime)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,players=[],errors=[]
let browser
async function enter(index,world='dkrc'){
 const ctx=await browser.newContext({viewport:{width:390,height:720}})
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url);if(world!=='dkrc')await page.locator('select').selectOption(world)
 await page.getByLabel('아이디').fill(f.credentials[index].login);await page.getByLabel('암호').fill(f.credentials[index].password)
 const login=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click()
 const t=await (await login).json();players.push({page,t});assert.equal(t.gameReady,false)
 await page.waitForFunction(()=>window.hintState?.ready,null,{timeout:15000})
 return page
}
const call=(p,fn)=>p.evaluate(fn),wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:10000})
const req=async(t,path,b)=>{const r=await fetch(url+path,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,data:await r.json()}}
try{
 await f.quotaPreset('server')
 const raw=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId:f.credentials[0].login,password:f.credentials[0].password},'127.0.0.2')
 assert.equal(raw.status,200);assert.equal((await runtime().move('Bearer '+raw.data.token,{op:'start'})).status,503)
 await f.adapter.session({op:'account-release'},'Bearer '+raw.data.token)
 await f.serverHintGate(true)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox']})
 const a=await enter(1),b=await enter(4),c=await enter(7,'healing')
 await call(a,()=>window.hintRefresh())
 await wait(a,()=>window.hintState.ready&&window.hintState.last?.peers.length===1)
 await wait(b,()=>window.hintState.last?.peers.length===1)
 const before=await Promise.all([a,b,c].map(p=>call(p,()=>window.hintState.reads))),initial=await call(a,()=>window.hintState.own.x)
 const moved=await call(a,()=>window.hintMove());assert.equal(moved.accepted,true)
 await wait(b,x=>window.hintState.last?.peers.some(p=>p.role===1&&p.body.x!==x),initial)
 assert.equal(calls.rest,1);assert.equal(calls.success,1);assert.equal(await call(c,()=>window.hintState.reads),before[2])
 assert.equal(await call(b,()=>window.hintState.reads),before[1]+1)
 assert.equal(await f.serverHintRpc('hint_sender',lastClaim),null)
 const actor=players[0].t.token,grant=await f.realtimeGrant('Bearer '+actor)
 assert.equal(await f.authorizeRealtime(grant.data.token,grant.data.writeTopic,true),false)
 const denials=socket.stats.denials;await call(a,()=>window.hintReplay());await a.waitForTimeout(400);assert.equal(socket.stats.denials,denials+1)
 const replay=await req(actor,'/api/movement',{op:'batch',sequence:moved.nextSequence-1,steps:[[127,0]]})
 assert.equal(replay.status,200);assert.equal(replay.data.replayed,true);assert.equal(Object.hasOwn(replay.data,'checkpointHint'),false);assert.equal(calls.rest,1)
 scenario='fail';await a.waitForTimeout(300);assert.equal((await call(a,()=>window.hintMove())).accepted,true);assert.equal(calls.rest,2);assert.equal(calls.success,1)
 const bReads=await call(b,()=>window.hintState.reads);await a.waitForTimeout(400);assert.equal(await call(b,()=>window.hintState.reads),bReads)
 await call(b,()=>window.hintRefresh());await wait(b,x=>window.hintState.last?.peers.some(p=>p.role===1&&p.body.x===x),await call(a,()=>window.hintState.own.x))
 scenario='expire';await a.waitForTimeout(300);assert.equal((await call(a,()=>window.hintMove())).accepted,true);assert.equal(calls.rest,2)
 scenario='revoke';revokedHeader='Bearer '+actor;await a.waitForTimeout(300);assert.equal((await call(a,()=>window.hintMove())).accepted,true);assert.equal(calls.rest,2)
 const budget=await f.quotaRpc('quota_status');assert.equal(budget.used.messages,39)
 const denied=await req(players[1].t.token,'/api/movement',{op:'batch',sequence:1,steps:[[127,0]]});assert.equal(denied.status,429);assert.equal(calls.rest,2)
 assert.equal((await req(actor,'/api/world',{op:'account-peers'})).status,401);assert.deepEqual(errors,[])
 assert.equal(budget.used.reads,calls.combinedReads)
 console.log('PASS real password browsers + read-only private sockets + server REST mock: quota atomic, direct client denied, replay no send, failure/expiry/revocation no duplicate, one RPC quota+snapshot',JSON.stringify({calls,quota:budget.used,socket:socket.stats}))
}catch(e){for(const {page,t} of players)console.log('browser',t.role,await page.evaluate(()=>({ready:window.hintState?.ready,hints:window.hintState?.hints,scheduled:window.hintState?.scheduled,expiresIn:window.hintState?.expiresIn,reads:window.hintState?.reads,last:window.hintState?.last?.peers?.map(p=>({role:p.role,x:p.body.x,serial:p.serial}))})).catch(()=>null));console.log('safe diagnostics',JSON.stringify({calls,socket:socket.stats,quota:await f.quotaRpc('quota_status')}));throw e}
finally{
 for(const {page,t} of players){await page.evaluate(()=>window.hintStop?.()).catch(()=>{});await f.adapter.session({op:'account-release'},'Bearer '+t.token).catch(()=>{})}
 await browser?.close();await socket.close();await new Promise(resolve=>server.close(resolve));await f.close()
}
