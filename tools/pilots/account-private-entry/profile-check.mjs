import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from './db.mjs'
import {localPrivateEntry} from './server.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const fixture=await passwordFixture(process.argv[2],{profilePilot:true})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-private-entry/profile-scene.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('index.html',import.meta.url)),module:outputFiles[0].contents,profilePilot:true})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const login=(i,worldId)=>go('/api/world',null,{op:'account-login',worldId,loginId:fixture.credentials[i].login,password:fixture.credentials[i].password})
const release=token=>go('/api/world',token,{op:'account-release'})
const profile=(token,data={op:'load'})=>go('/api/profile',token,data)
let browser
try{
 assert.equal((await profile(null)).status,401)
 assert.equal((await login(4,'boksul')).status,401)
 const fifth=await (await login(4,'dkrc')).json();assert.equal(fifth.role,4)
 assert.equal((await go('/private-entry.js',fifth.token)).status,200)
 const original=await (await profile(fifth.token)).json()
 assert.equal(original.worldId,'dkrc');assert.equal(original.state.wardrobe.wearing,0)
 const bad=structuredClone(original.state);bad.home.miles++
 assert.equal((await profile(fifth.token,{op:'save',revision:original.revision,state:bad})).status,403)
 const clothes=structuredClone(original.state);clothes.wardrobe.owned.push(2);clothes.wardrobe.wearing=2
 assert.equal((await profile(fifth.token,{op:'save',revision:original.revision,state:clothes})).status,403)
 assert.equal((await profile(fifth.token,{op:'load',worldId:'boksul'})).status,400)
 assert.equal((await release(fifth.token)).status,200)
 assert.equal((await profile(fifth.token)).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',route=>route.request().url().startsWith(url+'/')||route.request().url().startsWith('blob:'+url)?route.continue():route.abort())
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const credentials=fixture.credentials[1],outfit=page.getByLabel('보유 의상'),look=page.getByLabel('이 월드 주민 옷장 선택 (검수)')
 async function enter(world,capacity){
  await page.goto(url)
  await page.getByLabel('월드').selectOption(world)
  await page.getByLabel('아이디').fill(credentials.login);await page.getByLabel('암호').fill(credentials.password)
  const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.request().method()==='POST'&&r.status()===200)
  await page.getByRole('button',{name:'검수 입장'}).click()
  const ticket=await (await logged).json()
  assert.equal(ticket.role,1);assert.equal(ticket.worldId,world);assert.equal(ticket.gameReady,false)
  await page.getByText('읽기 전용 검수 · 1 / '+capacity+'명 표시').waitFor({timeout:45000})
  assert.equal(await page.locator('main canvas').count(),1)
  assert.equal(await page.getByLabel('암호').inputValue(),'')
  return ticket
 }
 async function exit(ticket){
  const released=page.waitForResponse(r=>r.url()===url+'/pilot'&&r.request().postData()?.includes('"release"'))
  await page.getByRole('button',{name:'나가기',exact:true}).click()
  assert.equal((await released).status(),200)
  await page.locator('.account-preview-runtime').waitFor({state:'detached'})
  assert.equal((await profile(ticket.token)).status,401)
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 }
 const first=await enter('dkrc',5)
 assert.equal(await outfit.inputValue(),'0');assert.equal(await look.inputValue(),'0')
 const writes=[]
 await page.route(url+'/api/profile',async route=>{
  const raw=route.request().postData(),b=JSON.parse(raw)
  if(b.op!=='save')return route.continue()
  writes.push(raw)
  if(writes.length===1){const response=await route.fetch();assert.equal(response.status(),200);return route.abort()}
  return route.continue()
 })
 await outfit.selectOption('1');await look.selectOption('1')
 await page.getByRole('button',{name:'저장',exact:true}).click()
 await page.getByText('연결 확인 후 다시 저장').waitFor()
 await page.getByRole('button',{name:'저장',exact:true}).click()
 await page.getByText(/저장 완료/).waitFor()
 assert.equal(writes.length,2);assert.equal(writes[0],writes[1])
 await page.unroute(url+'/api/profile')
 const saved=await (await profile(first.token)).json()
 assert.equal(saved.state.wardrobe.wearing,1);assert.equal(saved.state.looks[0],1)
 assert.equal(saved.revision,JSON.parse(writes[0]).revision+1)
 await exit(first)
 const other=await enter('boksul',2)
 assert.equal(await outfit.inputValue(),'1','global owned outfit persists across worlds')
 assert.equal(await look.inputValue(),'0','other world estate starts independently')
 await look.selectOption('2');await page.getByRole('button',{name:'저장',exact:true}).click()
 await page.getByText(/저장 완료/).waitFor()
 await exit(other)
 const back=await enter('dkrc',5)
 assert.equal(await outfit.inputValue(),'1');assert.equal(await look.inputValue(),'1','original world estate preserved')
 await exit(back)
 assert.deepEqual(errors,[])
 await context.close()
 assert.equal((await fixture.counts()).leases,0)
 console.log('PASS real browser cosmetic save: lost ACK exact retry, global owned outfit, distinct world look values after logout/relogin, fifth-seat HTTP access plus forged reward/ownership and cross-world denial')
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fixture.close()}
