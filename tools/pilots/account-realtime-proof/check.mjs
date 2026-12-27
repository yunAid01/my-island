import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {generateKeyPairSync} from 'node:crypto'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {localRealtimeSocket} from './socket.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {checkpointProofAuthority} from '../../../server/account-movement/checkpoint-proof.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true,realtimePilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const proof=checkpointProofAuthority({handle:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),verify:f.verify,privateKey,env})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-realtime-proof/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,
 domainPilot:{checkpointRealtime:true,move:proof.move,publicKey:proof.publicKey,grant:f.realtimeGrant}})
const socket=localRealtimeSocket(server,f.authorizeRealtime)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,players=[],errors=[]
let browser
async function enter(index,world='dkrc'){
 const ctx=await browser.newContext({viewport:{width:390,height:720}})
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 if(world!=='dkrc')await page.locator('select').selectOption(world)
 await page.getByLabel('아이디').fill(f.credentials[index].login);await page.getByLabel('암호').fill(f.credentials[index].password)
 const login=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click()
 const t=await (await login).json();players.push({page,t});assert.equal(t.worldId,world);assert.equal(t.gameReady,false)
 await page.waitForFunction(()=>window.proofState?.ready,null,{timeout:15000})
 return page
}
const call=(p,fn)=>p.evaluate(fn)
const count=p=>call(p,()=>window.proofState.seen.length)
const wait=(p,n)=>p.waitForFunction(n=>window.proofState.seen.length===n,n,{timeout:5000})
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox']})
 const a=await enter(1),b=await enter(4),c=await enter(7,'healing')
 // Both same-world peers know each other's grants; foreign context stays isolated.
 await call(a,()=>window.proofRefresh())
 await a.waitForFunction(()=>window.proofState.ready)
 const before=f.stats.writes,initial=await call(a,()=>window.proofState.own)
 await call(a,()=>window.proofMove());await wait(b,1)
 const peer=await call(b,()=>window.proofState.seen[0]),own=await call(a,()=>window.proofState.own)
 assert.equal(peer.role,1);assert.equal(peer.generation,players[0].t.generation);assert.equal(peer.serial,own.checkpointRevision)
 assert.equal(peer.body.x,own.x);assert.equal(peer.body.z,own.z);assert.notEqual(own.x,initial.x)
 assert.equal(f.stats.writes,before+1);assert.equal(await count(c),0)
 // Forged signature and old unsafely self-asserted pose can travel over
 // the actual private sender channel; neither becomes a confirmed peer.
 await call(a,()=>{window.proofForge();window.proofRawPose();window.proofRawReplay()})
 assert.equal(await call(a,()=>window.proofReplay()),false)
 const replay=await proof.move('Bearer '+players[0].t.token,{op:'batch',sequence:initial.nextSequence,steps:[[127,0]]})
 assert.equal(replay.data.replayed,true);assert.equal(Object.hasOwn(replay.data,'checkpointProof'),false)
 assert.equal(f.stats.writes,before+1)
 await a.waitForTimeout(500);assert.equal(await count(b),1)
 // Unchanged scope refreshes token on the same socket, with no success
 // ACK invented. Local broker checks actual SQL on every refresh.
 const joins=socket.stats.joins,connections=socket.stats.connections
 await call(b,()=>window.proofRefresh());await b.waitForFunction(()=>window.proofState.ready)
 await b.waitForTimeout(400)
 assert.equal(socket.stats.joins,joins);assert.equal(socket.stats.connections,connections);assert.equal(socket.stats.refreshes,2)
 await a.waitForTimeout(600)
 await call(a,()=>window.proofMove());await wait(b,2);assert.equal(await count(c),0)
 const stableWrites=f.stats.writes,stableBroadcasts=socket.stats.broadcasts
 await a.waitForTimeout(2200)
 assert.equal(f.stats.writes,stableWrites);assert.equal(socket.stats.broadcasts,stableBroadcasts)
 await call(a,()=>window.proofRawReplay());await a.waitForTimeout(300);assert.equal(await count(b),2)
 const active=players[0].t.token
 const grant=await f.realtimeGrant('Bearer '+active)
 assert.equal(grant.status,200)
 const foreign=await f.realtimeGrant('Bearer '+players[2].t.token)
 assert.equal(foreign.status,200)
 assert.equal(await f.authorizeRealtime(grant.data.token,foreign.data.writeTopic,false),false)
 assert.equal(await f.authorizeRealtime(grant.data.token,foreign.data.writeTopic,true),false)
 await call(a,()=>window.proofStop())
 assert.equal(await f.authorizeRealtime(grant.data.token,grant.data.writeTopic,true),false)
 const oldJoins=socket.stats.joins,oldConnections=socket.stats.connections
 // Active manifest drops released sender; reconnect, not in-band extension
 // of previously authorized topology. The old topic is never used again.
 await call(b,()=>window.proofRefresh());await b.waitForFunction(()=>window.proofState.ready)
 assert.equal(socket.stats.joins,oldJoins+1);assert.equal(socket.stats.connections,oldConnections+1)
 assert.equal(await count(b),2)
 assert.deepEqual(errors,[])
 console.log('PASS real password browsers + real loopback private WebSockets + actual SQL grant: signed checkpoint only, replay/forged/foreign denied, reconnect, zero idle writes/broadcasts',JSON.stringify({stats:socket.stats,writes:f.stats.writes,validMovementProofs:2}))
}catch(e){
 for(const {page} of players)console.log('Proof diagnostic',await page.evaluate(()=>({ready:window.proofState?.ready,seen:window.proofState?.seen.length,attempts:window.proofState?.attempts,accepted:window.proofState?.accepted})).catch(()=>null))
 throw e
}finally{
 for(const {page,t} of players){await page.evaluate(()=>window.proofStop?.()).catch(()=>{});await f.adapter.session({op:'account-release'},'Bearer '+t.token).catch(()=>{})}
 await browser?.close();await socket.close();await new Promise(resolve=>server.close(resolve));await f.close()
}
