import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {resourceRendererAuthority} from './authority.mjs'
import {guideFive} from '../account-movement/walk-five.mjs'
import {accountSharedTree as site} from '../../../src/world/accounts/account-resource-site.ts'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,resourcePilot:true}),a=resourceRendererAuthority(f)
const {outputFiles}=await build({entryPoints:['tools/pilots/account-resource-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:a})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const command=(t,path,c)=>go(path,t.token,c).then(async r=>({status:r.status,data:await r.json()}))
const row=t=>f.rpc('read',{p_nonce:f.verify('Bearer '+t.token).nonce})
const read=t=>command(t,'/api/resource',{op:'read',id:site.id}).then(r=>r.data)
const login=async(i,w)=>{const r=await go('/api/world',null,{op:'account-login',worldId:w,loginId:f.credentials[i].login,password:f.credentials[i].password});assert.equal(r.status,200);return r.json()}
const release=t=>go('/api/world',t.token,{op:'account-release'})
let browser,first,second,foreign,page
try{
 assert.equal((await go('/api/resource',null,{op:'read',id:site.id})).status,401)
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
 await page.getByText('공동 나무 베기 가능',{exact:true}).waitFor({timeout:45000})
 await page.getByText('서버 이동 검수 · 1 / 5명 표시').waitFor({timeout:45000})
 const take={op:'take',id:site.id,generation:0}
 assert.equal((await command(first,'/api/resource',take)).status,409)
 assert.equal((await command(first,'/api/resource',{...take,x:site.x,z:site.z})).status,400)
 assert.equal((await command(first,'/api/resource',{...take,wood:1000})).status,400)
 assert.equal((await go('/api/profile',first.token,{op:'save'})).status,404)
 second=await login(4,'dkrc');foreign=await login(7,'healing')
 for(const t of [second,foreign]){
  assert.equal((await go('/private-entry.js',t.token)).status,200)
  assert.equal((await command(t,'/api/movement',{op:'start'})).status,200)
 }
 const before=await Promise.all([row(first),row(second),row(foreign)])
 assert.ok(before.every(r=>r.estate.state.home.plots[0].dug))
 await page.getByRole('button',{name:'나무로 이동',exact:true}).click()
 await page.waitForFunction(({x,z})=>{const f=window.batchFrames.at(-1)?.confirmed;return document.querySelector('[aria-label="공동 나무"]')?.dataset.gate==='ready'&&f&&Math.hypot(f.x-x,f.z-z)<=2.04},{x:site.x,z:site.z},{timeout:70000})
 await page.waitForFunction(()=>window.resourceMeshes.includes('account-shared-tree')&&!window.resourceMeshes.includes('orchard-stumps'))
 if(process.env.TREE_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.TREE_SCREENSHOT_PREFIX+'-standing.png'})
 // A second real account reaches the same tree, using bounded directions.
 await guideFive({actors:[{}],move:(_h,c)=>command(second,'/api/movement',c),header:()=>'',tick:a.tick,region:'home',goals:[{x:site.x-1.8,z:site.z}],stepMs:1000})
 assert.equal((await read(second)).generation,0)
 const attempts=[]
 await page.route(url+'/api/resource',async route=>{
  const raw=route.request().postData(),c=JSON.parse(raw)
  if(c.op!=='take')return route.continue()
  attempts.push(raw)
  // A real other account wins just before browser's write. Discard its
  // first HTTP ACK then replay the exact same generation and check credit.
  a.tick(1000);const p=(await command(second,'/api/movement',{op:'read'})).data
  assert.equal((await command(second,'/api/movement',{op:'move',sequence:p.nextSequence,dx:0,dz:0})).status,200)
  const won=await command(second,'/api/resource',take);assert.equal(won.status,200)
  const replay=await command(second,'/api/resource',take);assert.equal(replay.data.replayed,true)
  const loser=await route.fetch();assert.equal(loser.status(),409);return route.fulfill({response:loser})
 })
 await page.getByRole('button',{name:'나무 베기',exact:true}).click()
 await page.getByText('공동 나무 재생 대기',{exact:true}).waitFor({timeout:20000})
 await page.waitForFunction(()=>!window.resourceMeshes.includes('account-shared-tree')&&window.resourceMeshes.includes('orchard-stumps'),null,{timeout:15000})
 if(process.env.TREE_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.TREE_SCREENSHOT_PREFIX+'-stump.png'})
 assert.equal(attempts.length,1)
 const after=await Promise.all([row(first),row(second),row(foreign)])
 assert.equal(after[0].assets.state.home.wood,before[0].assets.state.home.wood)
 assert.equal(after[1].assets.state.home.wood,before[1].assets.state.home.wood+3)
 assert.equal(after[1].assets.state.home.miles,before[1].assets.state.home.miles+30)
 assert.deepEqual(after.map(r=>r.estate),before.map(r=>r.estate));assert.deepEqual(after[2],before[2])
 assert.equal(after[0].world.revision,1);assert.equal(after[1].world.revision,1)
 assert.equal((await read(first)).generation,1);assert.equal((await read(second)).generation,1);assert.equal((await read(foreign)).generation,0)
 assert.equal((await command(second,'/api/resource',take)).data.replayed,true)
 assert.deepEqual(await row(second),after[1])
 assert.ok(!a.published.some(p=>p.action==='chop'),'loser never publishes action as accepted')
 assert.deepEqual(errors,[])
 await page.getByRole('button',{name:'나가기',exact:true}).click();await page.locator('.account-preview-runtime').waitFor({state:'detached'})
 await context.close()
 console.log('PASS actual 390px renderer observes other authenticated actor cut same tree; standing model hidden, actual stump visible; one reward, exact replay, loser/foreign/private unchanged')
}catch(error){
 if(page)console.log('Resource renderer failure diagnostic',JSON.stringify({panel:await page.locator('[aria-label="공동 나무"]').innerText().catch(()=>''),gate:await page.locator('[aria-label="공동 나무"]').getAttribute('data-gate').catch(()=>null),frames:await page.evaluate(()=>window.batchFrames?.slice(-3)).catch(()=>[]),commands:a.commands.slice(-8)}))
 throw error
}finally{
 await browser?.close()
 for(const t of [first,second,foreign])if(t)await release(t).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await f.close()
}
