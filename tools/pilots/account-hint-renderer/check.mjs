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
const peerReader=accountPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env}),moves=[],reads=[],grants=[]
// Fixture-wide hard limits independent of the client. No monthly provider
// budget claimed: actual distributed durable admission is still required.
const limits={reads:60,grants:12,renewals:6,messages:100,received:30,reconnects:2}
const domainPilot={checkpointRealtime:true,peerObservation:true,batchMode:true,
 hintRenderer:{publicKey:proof.publicKey,publishableKey:'sb_publishable_localfixture01234567890123456789',limits},
 async move(h,c){if(moves.length>=80)return {status:429,data:null};const r=await proof.move(h,c);moves.push({role:f.verify(h)?.role,status:r.status,op:c.op,body:r.data});return r},
 async peers(h,c){if(reads.length>=120)return {status:429,data:null};const r=await peerReader(h,c);reads.push({role:f.verify(h)?.role,status:r.status});return r},
 async grant(h){if(grants.length>=30)return {status:429,data:null};const r=await f.realtimeGrant(h);grants.push({role:f.verify(h)?.role,status:r.status});return r}}
const {outputFiles}=await build({entryPoints:['tools/pilots/account-hint-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot})
const socket=localRealtimeSocket(server,f.authorizeRealtime)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,players=[]
let browser
const go=(t,p,b)=>fetch(url+p,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(b)})
async function enter(index){
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url);await page.getByLabel('아이디').fill(f.credentials[index].login);await page.getByLabel('암호').fill(f.credentials[index].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click()
 const ticket=await (await logged).json(),entry={page,context,ticket,errors};players.push(entry);assert.equal(ticket.role,index);assert.equal(ticket.gameReady,false)
 await page.getByText(/서버 확정 위치 관찰/).waitFor({timeout:60000})
 assert.equal(await page.locator('main canvas').count(),1)
 return entry
}
const frame=p=>p.page.evaluate(()=>window.peerFrames?.at(-1))
const wait=(p,fn,arg)=>p.page.waitForFunction(fn,arg,{timeout:40000})
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const a=await enter(1),b=await enter(2)
 // First participant discovers second at the next signed grant baseline.
 await a.page.getByText(/2 \/ 5명/).waitFor({timeout:40000})
 await b.page.getByText(/2 \/ 5명/).waitFor({timeout:40000})
 const start=(await frame(a)).drawn.find(p=>p.role===2)
 // Wait until a fresh baseline or movement hint can establish authority.
 const beforeWrites=f.stats.writes
 await b.page.keyboard.down('ArrowDown')
 await wait(b,p=>{const q=window.peerFrames?.at(-1)?.drawn.find(x=>x.role===2);return q&&Math.hypot(q.x-p.x,q.z-p.z)>1.1},start)
 await b.page.keyboard.up('ArrowDown')
 await wait(b,p=>Math.hypot(window.peerFrames.at(-1).own.body.x-p.x,window.peerFrames.at(-1).own.body.z-p.z)>.7,start)
 const accepted=moves.filter(m=>m.role===2&&m.op==='batch'&&m.status===200).at(-1).body
 await wait(a,p=>{const f=window.peerFrames.at(-1),v=f.drawn.find(x=>x.role===2);return v&&Math.hypot(v.x-p.x,v.z-p.z)<.08},accepted)
 assert.ok(f.stats.writes>beforeWrites);assert.ok(socket.stats.broadcasts>0)
 const shown=(await frame(a)).drawn.find(p=>p.role===2);assert.equal(shown.serial,accepted.checkpointRevision)
 if(process.env.HINT_RENDER_SCREENSHOT)await a.page.screenshot({path:process.env.HINT_RENDER_SCREENSHOT})
 const frames=await a.page.evaluate(()=>window.peerFrames)
 assert.ok(frames.some(f=>{const v=f.drawn.find(x=>x.role===2);return v&&Math.hypot(v.x-start.x,v.z-start.z)>.05&&Math.hypot(v.x-accepted.x,v.z-accepted.z)>.08}))
 const idleWrites=f.stats.writes,idleBroadcasts=socket.stats.broadcasts
 await a.page.waitForTimeout(2300)
 assert.equal(f.stats.writes,idleWrites);assert.equal(socket.stats.broadcasts,idleBroadcasts)
 // Idle stale visual remains explicitly marked; no fresh peer data invented.
 const idle=await frame(a);assert.ok(idle.drawn.some(x=>x.role===2))
 if(!idle.peers.length)assert.match(await a.page.getByRole('status').innerText(),/최근 위치/)
 const oldConnections=socket.stats.connections;socket.dropAll()
 await wait(a,()=>window.hintBudget?.reconnects===1)
 await wait(b,()=>window.hintBudget?.reconnects===1)
 await a.page.getByText(/2 \/ 5명/).waitFor({timeout:30000})
 assert.ok(socket.stats.connections>=oldConnections+2)
 // Release B. No other client's authority is fabricated; A's next grant and
 // baseline removes prior stale visual within the bounded 15s cadence.
 await b.page.getByRole('button',{name:'나가기',exact:true}).click()
 await b.page.locator('[aria-label="서버 이동 관찰 검수"]').waitFor({state:'detached'})
 assert.equal((await go(b.ticket.token,'/api/world',{op:'account-peers'})).status,401)
 await a.page.getByText(/1 \/ 5명/).waitFor({timeout:25000});assert.ok(!(await frame(a)).drawn.some(p=>p.role===2))
 // Explicit visibility event is a deterministic lifecycle test; headless
 // background tabs do not reliably change visibility on every platform.
 const writesBeforeHidden=f.stats.writes
 await a.page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))})
 await a.page.locator('[aria-label="서버 이동 관찰 검수"]').waitFor({state:'detached'})
 await a.page.waitForTimeout(600);assert.equal(f.stats.writes,writesBeforeHidden)
 assert.equal((await go(a.ticket.token,'/api/world',{op:'account-peers'})).status,401)
 assert.ok(players.every(p=>p.errors.length===0))
 console.log('PASS real two authenticated WebGL contexts: confirmed movement via hint/read, interpolation, idle stale visual, bounded reconnect, release and synthetic hidden lifecycle',JSON.stringify({writes:f.stats.writes,reads:reads.length,grants:grants.length,socket:socket.stats}))
}catch(e){for(const p of players)console.log('Hint renderer diagnostic',JSON.stringify({role:p.ticket.role,frame:await frame(p).catch(()=>null),budget:await p.page.evaluate(()=>({used:window.hintBudget,reason:window.hintFailure})).catch(()=>null),errors:p.errors,text:await p.page.locator('main').innerText().catch(()=>null)}));console.log('safe network stats',JSON.stringify({reads,grants,socket:socket.stats}));throw e
}finally{
 for(const p of players)await go(p.ticket.token,'/api/world',{op:'account-release'}).catch(()=>{})
 await browser?.close();await socket.close();await new Promise(resolve=>server.close(resolve));await f.close()
}
