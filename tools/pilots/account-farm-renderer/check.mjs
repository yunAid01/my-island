import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {farmRendererAuthority} from './authority.mjs'
import {guideFive} from '../account-movement/walk-five.mjs'
import {plotCenters} from '../../../src/world/farming/fields.ts'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true}),a=farmRendererAuthority(f)
const {outputFiles}=await build({entryPoints:['tools/pilots/account-farm-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:a})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const command=(t,path,c)=>go(path,t.token,c).then(async r=>({status:r.status,data:await r.json()}))
const row=t=>f.rpc('read',{p_nonce:f.verify('Bearer '+t.token).nonce})
const read=t=>command(t,'/api/farm',{op:'read'}).then(r=>r.data)
const login=async(i,w)=>{const r=await go('/api/world',null,{op:'account-login',worldId:w,loginId:f.credentials[i].login,password:f.credentials[i].password});assert.equal(r.status,200);return r.json()}
const release=t=>go('/api/world',t.token,{op:'account-release'})
let browser,first,second,foreign,page
try{
 assert.equal((await go('/api/farm',null,{op:'read'})).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 page=await context.newPage();const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 await page.getByLabel('아이디').fill(f.credentials[1].login);await page.getByLabel('암호').fill(f.credentials[1].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();first=await (await logged).json()
 assert.equal(first.role,1);assert.equal(first.gameReady,false)
 await page.getByText('1번 · 빈 밭',{exact:true}).waitFor({timeout:45000})
 await page.getByText('서버 이동 검수 · 1 / 5명 표시').waitFor({timeout:45000})
 assert.equal(await page.locator('main canvas').count(),1)
 assert.equal((await command(first,'/api/farm',{op:'dig',index:0,revision:0})).status,409)
 assert.equal((await command(first,'/api/farm',{op:'dig',index:0,revision:0,x:0})).status,400)
 assert.equal((await go('/api/profile',first.token,{op:'save'})).status,404)
 second=await login(4,'dkrc');foreign=await login(7,'healing')
 for(const t of [second,foreign]){
  assert.equal((await go('/private-entry.js',t.token)).status,200)
  assert.equal((await command(t,'/api/movement',{op:'start'})).status,200)
 }
 const before=await Promise.all([row(first),row(second),row(foreign)])
 assert.ok(before.every(r=>r.estate.state.home.plots[4].dug))
 await page.getByRole('button',{name:'밭으로 이동',exact:true}).click()
 await page.getByRole('button',{name:'갈기',exact:true}).waitFor({timeout:45000})
 const [x,z]=plotCenters[0]
 await page.waitForFunction(({x,z})=>{const f=window.batchFrames.at(-1)?.confirmed;return document.querySelector('[aria-label="공동 풍차밭"]')?.dataset.gate==='ready'&&f&&Math.abs(Math.hypot(f.x-x,f.z-z)-1.34)<.12},{x,z},{timeout:45000})
 const arrived=await page.evaluate(()=>window.batchFrames.at(-1).confirmed)
 assert.ok(Math.abs(Math.hypot(arrived.x-x,arrived.z-z)-1.34)<.12)
 if(process.env.FARM_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.FARM_SCREENSHOT_PREFIX+'-arrival.png'})
 await page.getByRole('button',{name:'갈기',exact:true}).click()
 await page.getByText('1번 · 갈린 밭',{exact:true}).waitFor({timeout:15000})
 assert.equal((await read(second)).revision,1)
 // Actual first browser lost plant ACK, exact command retry, seed only once.
 const plantAttempts=[]
 await page.route(url+'/api/farm',async route=>{
  const raw=route.request().postData(),c=JSON.parse(raw)
  if(c.op!=='plant')return route.continue()
  plantAttempts.push(raw)
  if(plantAttempts.length===1){const r=await route.fetch();assert.equal(r.status(),200);return route.abort()}
  return route.continue()
 })
 await page.getByRole('button',{name:'심기',exact:true}).click()
 await page.getByText('1번 · 물 필요',{exact:true}).waitFor({timeout:20000})
 assert.equal(plantAttempts.length,2);assert.equal(plantAttempts[0],plantAttempts[1])
 assert.equal((await row(first)).assets.state.home.seeds[0],1)
 assert.equal((await read(second)).revision,2)
 // Wire participant follows actual bounded server inputs to same plot.
 const wireMove=(_h,c)=>command(second,'/api/movement',c)
 await guideFive({actors:[{}],move:wireMove,header:()=>'',tick:a.tick,region:'home',goals:[{x:x+1.34,z}],stepMs:1000})
 assert.equal((await command(second,'/api/farm',{op:'water',index:0,revision:2})).status,200)
 await page.getByText('1번 · 성장 중',{exact:true}).waitFor({timeout:15000})
 a.tick(45000)
 await page.getByText('1번 · 수확 가능',{exact:true}).waitFor({timeout:15000})
 await page.waitForFunction(()=>window.farmMeshes.includes('crop-0-stage-3'),null,{timeout:15000})
 if(process.env.FARM_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.FARM_SCREENSHOT_PREFIX+'-ripe.png'})
 // Refresh second canonical checkpoint; actual browser flushes its own.
 a.tick(1000)
 const p=(await command(second,'/api/movement',{op:'read'})).data
 assert.equal((await command(second,'/api/movement',{op:'move',sequence:p.nextSequence,dx:0,dz:0})).status,200)
 const harvest={op:'harvest',index:0,revision:3},results=[]
 await page.route(url+'/api/farm',async route=>{
  const c=JSON.parse(route.request().postData())
  if(c.op!=='harvest')return route.continue()
  const [r,other]=await Promise.all([route.fetch(),command(second,'/api/farm',harvest)])
  results.push(r.status(),other.status)
  await route.fulfill({response:r})
 })
 await page.getByRole('button',{name:'수확',exact:true}).click()
 await page.getByText('1번 · 빈 밭',{exact:true}).waitFor({timeout:15000})
 const winner=results[0]===200?first:second
 assert.deepEqual([...results].sort(),[200,409]);await page.waitForFunction(()=>!window.farmMeshes.includes('crop-0-stage-3'),null,{timeout:15000})
 const after=await Promise.all([row(first),row(second),row(foreign)])
 assert.equal(after[0].world.revision,4);assert.equal(after[1].world.revision,4)
 assert.equal(after[0].assets.state.home.stock[0]+after[1].assets.state.home.stock[0],1)
 assert.equal(after[0].assets.state.home.miles+after[1].assets.state.home.miles,before[0].assets.state.home.miles+before[1].assets.state.home.miles+20)
 assert.deepEqual(after.map(r=>r.estate),before.map(r=>r.estate));assert.deepEqual(after[2],before[2])
 const replay=await command(winner,'/api/farm',harvest);assert.equal(replay.data.replayed,true)
 assert.deepEqual(await row(winner),after[winner===first?0:1])
 assert.ok(a.published.some(p=>p.action==='dig'||p.action==='plant'))
 assert.deepEqual(errors,[])
 await page.getByRole('button',{name:'나가기',exact:true}).click();await page.locator('.account-preview-runtime').waitFor({state:'detached'})
 await context.close()
 console.log('PASS real 390px private farm renderer + authenticated wire: actual approach, dig/plant exact ACK retry, water/growth, simultaneous harvest once, private/foreign plots preserved')
}catch(error){
 if(page)console.log('Farm renderer failure diagnostic',JSON.stringify({panel:await page.locator('[aria-label="공동 풍차밭"]').innerText().catch(()=>''),gate:await page.locator('[aria-label="공동 풍차밭"]').getAttribute('data-gate').catch(()=>null),frames:await page.evaluate(()=>window.batchFrames?.slice(-3)).catch(()=>[]),commands:a.commands.slice(-8)}))
 throw error
}finally{
 await browser?.close()
 for(const t of [first,second,foreign])if(t)await release(t).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await f.close()
}
