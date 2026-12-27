import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
if(process.env.VERCEL_ENV==='production')throw Error('Local only')
const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
const cfg={verify:fixture.verify,rpc:fixture.checkpointRpc,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),env}
const reader=accountPeerSnapshot({verify:fixture.verify,rpc:fixture.peerRpc,env}),moves=[],reads=[]
const domainPilot={batchMode:true,peerObservation:true,
 async move(h,c){const r=await accountCheckpointAuthority(cfg).handle(h,c);moves.push({role:fixture.verify(h)?.role,op:c.op,status:r.status,body:r.data});return r},
 async peers(h,c){const r=await reader(h,c);reads.push({role:fixture.verify(h)?.role,status:r.status});return r}}
const {outputFiles}=await build({entryPoints:['tools/pilots/account-peer-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const row=t=>fixture.rpc('read',{p_nonce:fixture.verify('Bearer '+t.token).nonce})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
let browser,foreign,players=[]
async function open(i){
 const context=await browser.newContext({viewport:{width:720,height:520}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await context.newPage(),errors=[],requests=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(r.url()===url+'/pilot')requests.push(JSON.parse(r.postData()??'{}').op)})
 await page.goto(url);const c=fixture.credentials[i]
 await page.getByLabel('아이디').fill(c.login);await page.getByLabel('암호').fill(c.password)
 const login=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();const ticket=await (await login).json()
 const entry={context,page,errors,requests,ticket};players.push(entry)
 await page.getByText(/서버 확정 위치 관찰/).waitFor({timeout:60000})
 return entry
}
const frame=p=>p.page.evaluate(()=>window.peerFrames?.at(-1))
try{
 assert.equal((await go('/api/world',null,{op:'account-peers'})).status,401)
 const wrong=fixture.credentials[7]
 assert.equal((await go('/api/world',null,{op:'account-login',worldId:'dkrc',loginId:wrong.login,password:wrong.password})).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const a=await open(1),b=await open(2)
 assert.equal(a.ticket.role,1);assert.equal(b.ticket.role,2)
 for(const p of [a,b])assert.equal(await p.page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 await a.page.getByText('서버 확정 위치 관찰 · 2 / 5명').waitFor({timeout:30000})
 await b.page.getByText('서버 확정 위치 관찰 · 2 / 5명').waitFor({timeout:30000})
 const start=(await frame(a)).peers.find(p=>p.role===2)
 const beforeA=await row(a.ticket),beforeB=await row(b.ticket)
 // Foreign role 2 exists, but never aliases DKRC role 2.
 const login=await go('/api/world',null,{op:'account-login',worldId:'healing',loginId:wrong.login,password:wrong.password});assert.equal(login.status,200);foreign=await login.json()
 assert.equal((await go('/private-entry.js',foreign.token)).status,200)
 assert.equal((await go('/api/movement',foreign.token,{op:'start'})).status,200)
 const fr=await (await go('/api/world',foreign.token,{op:'account-peers'})).json();assert.deepEqual(fr.peers,[])
 assert.equal((await go('/api/world',a.ticket.token,{op:'account-peers',worldId:'healing'})).status,400)
 for(const op of ['publish','ack','events','snapshot'])assert.equal((await go('/pilot',a.ticket.token,{op})).status,404)
 assert.equal((await go('/api/movement',b.ticket.token,{op:'move',sequence:1,dx:0,dz:1,x:99})).status,400)
 if(process.env.PEER_SCREENSHOT_PREFIX)await a.page.screenshot({path:process.env.PEER_SCREENSHOT_PREFIX+'-before.png'})
 await b.page.bringToFront();await b.page.keyboard.down('ArrowDown')
 await b.page.waitForFunction(p=>{const f=window.peerFrames?.at(-1);return f&&Math.hypot(f.drawn.find(x=>x.role===2).x-p.x,f.drawn.find(x=>x.role===2).z-p.z)>1.1},start.body,{timeout:20000})
 await b.page.keyboard.up('ArrowDown')
 await b.page.waitForFunction(p=>{const f=window.peerFrames?.at(-1);return f&&Math.hypot(f.own.body.x-p.x,f.own.body.z-p.z)>.7},start.body,{timeout:20000})
 const accepted=moves.filter(m=>m.role===2&&m.op==='batch'&&m.status===200).at(-1).body
 await a.page.bringToFront()
 await a.page.waitForFunction(p=>{const f=window.peerFrames?.at(-1),q=f?.peers.find(x=>x.role===2),v=f?.drawn.find(x=>x.role===2);return q&&v&&Math.hypot(q.body.x-p.x,q.body.z-p.z)<.001&&Math.hypot(v.x-p.x,v.z-p.z)<.08},accepted,{timeout:30000})
 const settled=await frame(a),peer=settled.peers.find(x=>x.role===2)
 assert.equal(peer.serial,accepted.checkpointRevision);assert.ok(dist(peer.body,accepted)<.001)
 if(process.env.PEER_SCREENSHOT_PREFIX)await a.page.screenshot({path:process.env.PEER_SCREENSHOT_PREFIX+'-after.png'})
 const writes=fixture.stats.writes
 await a.page.waitForTimeout(4700)
 const idle=await frame(a);assert.deepEqual(idle.peers.find(p=>p.role===2),peer)
 assert.ok(dist(idle.drawn.find(p=>p.role===2),settled.drawn.find(p=>p.role===2))<.08)
 assert.equal(fixture.stats.writes,writes)
 assert.deepEqual(await row(a.ticket),beforeA);assert.deepEqual(await row(b.ticket),beforeB)
 assert.ok(players.every(p=>p.requests.every(op=>['open','renew'].includes(op))))
 assert.ok(players.every(p=>p.errors.length===0))
 // Browser release, actual actor removed on remaining observer.
 await b.page.getByRole('button',{name:'나가기',exact:true}).click()
 await b.page.locator('[aria-label="서버 이동 관찰 검수"]').waitFor({state:'detached'})
 await a.page.getByText('서버 확정 위치 관찰 · 1 / 5명').waitFor({timeout:12000})
 assert.ok(!(await frame(a)).drawn.some(p=>p.role===2))
 assert.equal((await go('/api/world',b.ticket.token,{op:'account-peers'})).status,401)
 assert.ok(reads.length>0)
 console.log('PASS two authenticated WebGL contexts; confirmed peer movement, >4s stationary, same-world only, release removes actual 3D actor, zero idle writes / no publish ACK; no save changes')
 console.log('Checkpoint transport diagnostic',JSON.stringify({writes:fixture.stats.writes,reads:reads.length,commands:moves.length,displacement:dist(start.body,peer.body)}))
} catch(e){
 for(const p of players)console.log('Peer renderer diagnostic',JSON.stringify({role:p.ticket.role,frame:await frame(p).catch(()=>null),errors:p.errors,requests:p.requests.slice(-6)}))
 throw e
}finally{
 for(const p of players)await go('/api/world',p.ticket.token,{op:'account-release'}).catch(()=>{})
 if(foreign)await go('/api/world',foreign.token,{op:'account-release'}).catch(()=>{})
 await browser?.close();await new Promise(resolve=>server.close(resolve));await fixture.close()
}
