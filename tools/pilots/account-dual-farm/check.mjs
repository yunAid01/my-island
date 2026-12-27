import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {accountFarmPeerSnapshot} from '../../../server/account-farm/peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true,peerPilot:true,farmPeerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_FARM_EVENTS_PILOT:'1',ISLAND_ACCOUNT_FARM_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const domainPilot={batchMode:true,peerObservation:true,farmEventObservation:true,farmMode:true,
 move:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),
 farm:accountFarmPilot({...cfg,position:(a,t)=>accountCheckpointAuthority(cfg).position(a,t)}),
 peers:accountFarmPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env})}
const {outputFiles}=await build({entryPoints:['tools/pilots/account-dual-farm/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const row=t=>f.rpc('read',{p_nonce:f.verify('Bearer '+t).nonce})
const pages=[],tokens=[],errors=[]
let browser
async function enter(i){
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await context.newPage();pages.push(page);page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 await page.getByLabel('아이디').fill(f.credentials[i].login);await page.getByLabel('암호').fill(f.credentials[i].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click()
 const ticket=await (await logged).json();tokens.push(ticket.token);assert.equal(ticket.role,i);assert.equal(ticket.gameReady,false)
 await page.getByText('1번 · 빈 밭',{exact:true}).waitFor({timeout:90000})
 assert.equal(await page.locator('main canvas').count(),1)
 return page
}
const ready=(p)=>p.waitForFunction(()=>document.querySelector('[aria-label="공동 풍차밭"]')?.dataset.gate==='ready',null,{timeout:90000})
const expectField=(p,revision,crop=false)=>p.waitForFunction(({revision,crop})=>window.farmFrame?.revision===revision&&window.farmFrame.dug.includes(0)&&(!crop||window.farmFrame.crops.some(n=>n.startsWith('crop-0-stage-'))),{revision,crop},{timeout:25000})
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const p=await enter(1),q=await enter(4)
 const [a,b]=tokens
 const before=await Promise.all(tokens.map(row))
 assert.ok(before.every(r=>r.estate.state.home.plots[4].dug))
 for(const page of pages)await page.getByText('서버 확정 위치 관찰 · 2 / 5명').waitFor({timeout:60000})
 for(const page of pages)await page.getByRole('button',{name:'밭으로 이동',exact:true}).click()
 await Promise.all(pages.map(ready))
 await q.waitForFunction(()=>window.peerFrames?.at(-1)?.drawn.some(p=>p.role===1&&p.action===''),null,{timeout:15000})
 await p.getByRole('button',{name:'갈기',exact:true}).click()
 await Promise.all(pages.map(page=>expectField(page,1)))
 await q.waitForFunction(()=>window.peerFrames?.some(f=>f.drawn.some(p=>p.role===1&&p.action==='dig')),null,{timeout:15000})
 if(process.env.DUAL_FARM_SCREENSHOT_PREFIX){
  await p.screenshot({path:process.env.DUAL_FARM_SCREENSHOT_PREFIX+'-actor.png'})
  await q.screenshot({path:process.env.DUAL_FARM_SCREENSHOT_PREFIX+'-peer.png'})
 }
 await p.waitForTimeout(4200)
 const attempts=[]
 await p.route(url+'/api/farm',async route=>{
  const raw=route.request().postData(),c=JSON.parse(raw)
  if(c.op!=='plant')return route.continue()
  attempts.push(raw)
  if(attempts.length===1){const r=await route.fetch();if(r.status()===200)return route.abort();return route.fulfill({response:r})}
  return route.continue()
 })
 await p.getByText('1번 · 갈린 밭',{exact:true}).waitFor({timeout:20000})
 await ready(p)
 await p.getByRole('button',{name:'심기',exact:true}).click()
 await Promise.all(pages.map(page=>expectField(page,2,true)))
 await p.getByText('1번 · 물 필요',{exact:true}).waitFor({timeout:20000})
 assert.equal(attempts.length,2);assert.equal(attempts[0],attempts[1])
 const after=await Promise.all(tokens.map(row))
 assert.deepEqual(after.map(r=>r.estate),before.map(r=>r.estate))
 assert.deepEqual(after[1].assets,before[1].assets)
 assert.equal(after[0].assets.state.home.seeds[0],before[0].assets.state.home.seeds[0]-1)
 assert.deepEqual(after[0].world,after[1].world)
 assert.equal(after[0].world.state.fixedFarmV1.revision,2)
 await q.getByText('1번 · 물 필요',{exact:true}).waitFor({timeout:20000})
 await ready(q);await q.getByRole('button',{name:'물주기',exact:true}).click()
 await Promise.all(pages.map(page=>expectField(page,3,true)))
 await q.getByText('1번 · 성장 중',{exact:true}).waitFor({timeout:20000})
 assert.equal((await go('/pilot',a,{op:'publish'})).status,404)
 assert.equal((await go('/pilot',b,{op:'ack'})).status,404)
 await p.waitForTimeout(4200)
 const writes=f.stats.writes
 await p.waitForTimeout(4500)
 assert.equal(f.stats.writes,writes)
 assert.deepEqual(errors,[])
 console.log('PASS two independent actual authenticated WebGL contexts: both UI approaches, peer dig motion, same planted and watered bed, exact lost ACK replay debits once, idle no movement writes')
}catch(error){
 for(const page of pages)console.log('dual farm diagnostic',JSON.stringify({text:await page.locator('main').innerText().catch(()=>null),frame:await page.evaluate(()=>({farm:window.farmFrame,peers:window.peerFrames?.at(-1)})).catch(()=>null)}))
 throw error
}finally{
 await browser?.close()
 for(const t of tokens)await go('/api/world',t,{op:'account-release'}).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await f.close()
}
