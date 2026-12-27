import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {generateKeyPairSync} from 'node:crypto'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {localRealtimeSocket} from '../account-realtime-proof/socket.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {checkpointProofAuthority} from '../../../server/account-movement/checkpoint-proof.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true,realtimePilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const proof=checkpointProofAuthority({handle:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),verify:f.verify,privateKey,hintOnly:true,env})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-realtime-hints/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,
 domainPilot:{checkpointRealtime:true,peerObservation:true,move:proof.move,publicKey:proof.publicKey,grant:f.realtimeGrant,peers:accountPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env})}})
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
 await page.waitForFunction(()=>window.hintState?.ready,null,{timeout:15000})
 return page
}
const call=(p,fn)=>p.evaluate(fn)
const wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:10000})
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox']})
 const a=await enter(1),b=await enter(4),c=await enter(7,'healing')
 await call(a,()=>window.hintRefresh())
 await wait(a,()=>window.hintState.ready&&window.hintState.last?.peers.length===1)
 await wait(b,()=>window.hintState.last?.peers.length===1)
 await wait(c,()=>window.hintState.last?.peers.length===0)
 const before=await Promise.all([a,b,c].map(p=>call(p,()=>window.hintState.reads))),writes=f.stats.writes
 const initial=await call(a,()=>window.hintState.own.x)
 assert.equal(await call(a,()=>window.hintMove()),true)
 await wait(b,x=>window.hintState.last?.peers.some(p=>p.role===1&&p.body.x!==x),initial)
 const own=await call(a,()=>window.hintState.own),observed=await call(b,()=>window.hintState.last.peers[0])
 assert.equal(observed.body.x,own.x);assert.equal(observed.serial,own.checkpointRevision)
 const wire=socket.lastPayload(),payload=JSON.parse(Buffer.from(wire.payload.payload,'base64url').toString())
 assert.equal(wire.event,'checkpoint-hint');assert.deepEqual(Object.keys(payload).sort(),['expires','issued','serial','v'])
 assert.equal(Object.hasOwn(own,'checkpointProof'),false)
 assert.equal(f.stats.writes,writes+1)
 assert.equal(await call(c,()=>window.hintState.hints),0)
 assert.equal(await call(c,()=>window.hintState.reads),before[2])
 const bReads=await call(b,()=>window.hintState.reads)
 assert.equal(bReads,before[1]+1)
 await call(a,()=>window.hintReplay());await a.waitForTimeout(1100)
 assert.equal(await call(b,()=>window.hintState.reads),bReads)
 const afterRead=await call(b,()=>window.hintState.reads),afterWrites=f.stats.writes,afterBroadcast=socket.stats.broadcasts
 await a.waitForTimeout(1500)
 assert.equal(await call(b,()=>window.hintState.reads),afterRead);assert.equal(f.stats.writes,afterWrites);assert.equal(socket.stats.broadcasts,afterBroadcast)
 // Revoke observer lease without closing its socket to simulate hosted
 // cached subscription. Actual loopback RLS would deny delivery, so force
 // exactly the opaque latest signed hint over the stale subscription.
 await f.adapter.session({op:'account-release'},'Bearer '+players[1].t.token)
 assert.equal(await call(a,()=>window.hintMove()),true)
 for(let n=0;n<50&&socket.stats.broadcasts===afterBroadcast;n++)await a.waitForTimeout(20)
 assert.equal(socket.stats.broadcasts,afterBroadcast+1)
 socket.cachedDelivery()
 await wait(b,()=>window.hintState.last===null)
 assert.equal(await call(b,()=>window.hintState.reads),afterRead+1)
 assert.equal(await call(c,()=>window.hintState.reads),before[2])
 socket.cachedDelivery();await a.waitForTimeout(400)
 assert.equal(await call(b,()=>window.hintState.reads),afterRead+1)
 assert.deepEqual(errors,[])
 console.log('PASS actual 3 browser sockets: opaque signed hint triggers one authoritative scoped read, replay and idle zero read/write, simulated cached revoked delivery discloses no coordinates and active read denied',JSON.stringify({stats:socket.stats,writes:f.stats.writes,baselineReads:before,hintReads:1,revokedReadDenied:1}))
}catch(e){
 for(const {page} of players)console.log('Hint diagnostic',await page.evaluate(()=>({ready:window.hintState?.ready,reads:window.hintState?.reads,hints:window.hintState?.hints,seen:window.hintState?.seen.length})).catch(()=>null))
 throw e
}finally{
 for(const {page,t} of players){await page.evaluate(()=>window.hintStop?.()).catch(()=>{});await f.adapter.session({op:'account-release'},'Bearer '+t.token).catch(()=>{})}
 await browser?.close();await socket.close();await new Promise(resolve=>server.close(resolve));await f.close()
}
