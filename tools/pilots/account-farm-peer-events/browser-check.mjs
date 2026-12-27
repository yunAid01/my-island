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
import {plotCenters} from '../../../src/world/farming/fields.ts'
import {walkTo} from './walk.mjs'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true,peerPilot:true,farmPeerPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_FARM_EVENTS_PILOT:'1',ISLAND_ACCOUNT_FARM_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const domainPilot={batchMode:true,peerObservation:true,farmEventObservation:true,
 move:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),
 farm:accountFarmPilot({...cfg,position:(a,t)=>accountCheckpointAuthority(cfg).position(a,t)}),
 peers:accountFarmPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env})}
const {outputFiles}=await build({entryPoints:['tools/pilots/account-farm-peer-events/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const command=async(t,path,c)=>{const r=await go(path,t,c);return {status:r.status,data:await r.json()}}
const move=(t,c)=>command(t,'/api/movement',c),farm=(t,c)=>command(t,'/api/farm',c)
const row=t=>f.rpc('read',{p_nonce:f.verify('Bearer '+t).nonce})
const [x,z]=plotCenters[0]
let browser,actor,observer,page
try{
 const c=f.credentials[1],login=await command(null,'/api/world',{op:'account-login',worldId:'dkrc',loginId:c.login,password:c.password})
 assert.equal(login.status,200);actor=login.data.token
 assert.equal((await go('/private-entry.js',actor)).status,200)
 const start=await move(actor,{op:'start'});assert.equal(start.status,200)
 const actorFoot=await walkTo(c=>move(actor,c),{x,z:z+1.34},start.data)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 page=await context.newPage();const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Before the actual authenticated private module starts, route the same
 // observer lease toward the field by genuine direction inputs. No teleport.
 await page.route(url+'/private-entry.js',async route=>{
  const token=route.request().headers().authorization.slice(7),actual=await route.fetch()
  assert.equal(actual.status(),200)
  const s=await move(token,{op:'start'});assert.equal(s.status,200)
  await walkTo(c=>move(token,c),{x:x+3.4,z:z+2.8},s.data)
  await route.fulfill({response:actual})
 })
 await page.goto(url)
 await page.getByLabel('아이디').fill(f.credentials[4].login);await page.getByLabel('암호').fill(f.credentials[4].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();observer=(await (await logged).json()).token
 await page.getByText('서버 확정 위치 관찰 · 2 / 5명').waitFor({timeout:60000})
 await page.waitForFunction(()=>window.peerFrames?.at(-1)?.drawn.some(p=>p.role===1&&p.action==='')&&window.farmFrame?.revision===0&&window.farmFrame.dug.length===0)
 const before=await row(actor)
 // Renew and refresh exact actor checkpoint after browser startup.
 assert.equal((await command(actor,'/api/world',{op:'account-renew'})).status,200)
 const refreshed=await move(actor,{op:'move',sequence:actorFoot.nextSequence,dx:0,dz:0});assert.equal(refreshed.status,200)
 const dig={op:'dig',index:0,revision:0}
 assert.equal((await farm(actor,dig)).status,200)
 assert.equal((await farm(actor,dig)).data.replayed,true)
 assert.equal((await farm(observer,dig)).status,409)
 await page.waitForFunction(()=>window.peerFrames?.some(f=>f.drawn.some(p=>p.role===1&&p.action==='dig'))&&window.farmFrame?.revision===1&&window.farmFrame.dug.includes(0),null,{timeout:10000})
 if(process.env.FARM_EVENT_SCREENSHOT)await page.screenshot({path:process.env.FARM_EVENT_SCREENSHOT})
 await page.waitForTimeout(4500)
 const frames=await page.evaluate(()=>window.peerFrames)
 const actions=frames.map(f=>f.drawn.find(p=>p.role===1)?.action??'')
 const transitions=actions.filter((a,i)=>a==='dig'&&(i===0||actions[i-1]!=='dig')).length
 assert.equal(transitions,1);assert.equal(actions.at(-1),'');assert.deepEqual(await page.evaluate(()=>window.farmFrame),{revision:1,dug:[0]})
 const after=await row(actor);assert.equal(after.world.state.fixedFarmV1.revision,1)
 assert.deepEqual(after.estate,before.estate);assert.deepEqual(after.assets.state,before.assets.state)
 assert.deepEqual(errors,[])
 assert.equal((await go('/pilot',observer,{op:'publish'})).status,404)
 await page.getByRole('button',{name:'나가기',exact:true}).click()
 await page.locator('[aria-label="서버 이동 관찰 검수"]').waitFor({state:'detached'});await context.close()
 console.log('PASS actual authenticated WebGL observer sees accepted same-world peer dig exactly once, replay/loser silent and no profile rewards')
}catch(e){
 if(page)console.log('Farm peer renderer diagnostic',JSON.stringify({frame:await page.evaluate(()=>window.peerFrames?.at(-1)).catch(()=>null),text:await page.locator('main').innerText().catch(()=>null)}))
 throw e
}finally{
 await browser?.close()
 for(const t of [actor,observer])if(t)await go('/api/world',t,{op:'account-release'}).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await f.close()
}
