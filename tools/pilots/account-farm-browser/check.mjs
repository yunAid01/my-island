import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {browserFarmAuthority} from './authority.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const fixture=await passwordFixture(process.argv[2],{farmPilot:true}),authority=browserFarmAuthority(fixture)
const {outputFiles}=await build({entryPoints:['tools/pilots/account-farm-browser/panel.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:authority})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const login=(i,worldId)=>go('/api/world',null,{op:'account-login',worldId,loginId:fixture.credentials[i].login,password:fixture.credentials[i].password})
const release=token=>go('/api/world',token,{op:'account-release'})
const read=token=>go('/api/farm',token,{op:'read'}).then(r=>r.json())
const row=token=>fixture.rpc('read',{p_nonce:fixture.verify('Bearer '+token).nonce})
const live=new Set(),players=[]
let browser,other
async function enter(i){
 const context=await browser.newContext({viewport:{width:390,height:540}})
 await context.route('**/*',route=>route.request().url().startsWith(url+'/')||route.request().url().startsWith('blob:'+url)?route.continue():route.abort())
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const replies=[];page.on('response',r=>{if(r.url()===url+'/private-entry.js'||r.url()===url+'/api/farm')replies.push([new URL(r.url()).pathname,r.status()])})
 await page.goto(url)
 await page.getByLabel('아이디').fill(fixture.credentials[i].login)
 await page.getByLabel('암호').fill(fixture.credentials[i].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.request().method()==='POST'&&r.status()===200)
 await page.getByRole('button',{name:'검수 입장'}).click()
 const ticket=await (await logged).json();live.add(ticket.token)
 assert.equal(ticket.worldId,'dkrc');assert.equal(ticket.gameReady,false)
 try{await page.getByText('1번 · 빈 밭').waitFor({timeout:6000})}
 catch(e){console.log('Initial panel diagnostic',JSON.stringify({main:await page.locator('main').innerText(),error:await page.locator('form output').innerText(),visibility:await page.evaluate(()=>document.visibilityState),replies,errors:errors.length}));throw e}
 players.push({page,context,errors,ticket});return ticket
}
try{
 assert.equal((await go('/api/farm',null,{op:'read'})).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 const tickets=[await enter(1),await enter(4)]
 assert.deepEqual(tickets.map(t=>t.role),[1,4]);console.log('Two password browser leases admitted')
 other=await (await login(7,'healing')).json();live.add(other.token)
 assert.equal((await go('/private-entry.js',other.token)).status,200)
 assert.equal((await read(other.token)).revision,0)
 assert.deepEqual(Object.keys(await read(tickets[0].token)).sort(),['worldId','worldRevision','assetRevision','revision','plots','phases','now','seeds','stock','miles'].sort())
 const request=(i,c)=>go('/api/farm',tickets[i].token,c)
 const dig={op:'dig',index:0,revision:0}
 assert.equal((await request(0,dig)).status,409,'cannot dig from plaza')
 assert.equal((await request(0,{...dig,x:0,z:0})).status,400)
 assert.equal((await request(0,{...dig,miles:999})).status,400)
 assert.equal((await go('/api/profile',tickets[0].token,{op:'save'})).status,404)
 const before=await Promise.all(tickets.map(t=>row(t.token)))
 assert.ok(before.every(r=>r.estate.state.home.plots[4].dug===true))
 await authority.guide(tickets.map(t=>t.token))
 async function both(label){for(const p of players)await p.page.getByText('1번 · '+label,{exact:true}).waitFor()}
 async function act(i,name,phase){authority.tick(250);await players[i].page.getByRole('button',{name,exact:true}).click();await both(phase)}
 assert.equal((await request(1,dig)).status,409,'needs shovel')
 await act(0,'갈기','갈린 밭')
 assert.equal((await request(1,{op:'plant',index:0,revision:1,crop:0})).status,409,'no seed')
 await act(0,'심기','물 필요')
 assert.equal((await request(0,{op:'water',index:0,revision:2})).status,409,'no can')
 assert.equal((await request(0,{op:'harvest',index:0,revision:2})).status,409,'unwatered')
 await act(1,'물주기','성장 중')
 assert.equal((await request(1,{op:'harvest',index:0,revision:3})).status,409,'not ripe')
 const watered=await Promise.all(tickets.map(t=>row(t.token)))
 assert.equal(watered[0].assets.state.home.seeds[0],1)
 assert.equal(watered[1].assets.state.home.seeds[0],0)
 assert.equal((await read(other.token)).revision,0)
 authority.tick(45000);await both('수확 가능')
 console.log('Both browsers observed dig, plant, water, ripening')
 let arrivals=0,openBarrier
 const barrier=new Promise(resolve=>{openBarrier=resolve}),attempts=[[],[]],results=[]
 for(const [i,p] of players.entries())await p.page.route(url+'/api/farm',async route=>{
  const raw=route.request().postData(),c=JSON.parse(raw)
  if(c.op!=='harvest')return route.continue()
  attempts[i].push(raw)
  if(attempts[i].length!==1)return route.continue()
  if(++arrivals===2)openBarrier()
  await Promise.race([barrier,new Promise((_,reject)=>setTimeout(()=>reject(Error('Concurrent harvest missing')),10000))])
  const r=await route.fetch();results.push({i,status:r.status()})
  if(r.status()===200)return route.abort()
  return route.fulfill({response:r})
 })
 await Promise.all(players.map(p=>p.page.getByRole('button',{name:'수확',exact:true}).click()))
 for(const p of players)await p.page.waitForFunction(()=>document.querySelector('main output')?.textContent?.includes('재시도')||document.querySelector('main output')?.textContent?.includes('바뀌었어요'))
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 const winner=results.find(r=>r.status===200).i
 await players[winner].page.getByRole('button',{name:'같은 요청 재시도',exact:true}).click()
 await players[winner].page.getByText('공동 작업 완료',{exact:true}).waitFor()
 assert.equal(attempts[winner][0],attempts[winner][1]);await both('빈 밭')
 const after=await Promise.all(tickets.map(t=>row(t.token)))
 for(const [i,r] of after.entries()){
  const win=i===winner?1:0
  assert.equal(r.assets.state.home.stock[0],before[i].assets.state.home.stock[0]+win)
  assert.equal(r.assets.state.home.miles,before[i].assets.state.home.miles+20*win)
  assert.equal(r.assets.state.home.harvested,before[i].assets.state.home.harvested+win)
  assert.deepEqual(r.estate,before[i].estate)
  assert.equal(r.world.revision,4)
 }
 assert.equal((await read(other.token)).revision,0)
 assert.equal((await go('/api/farm',other.token,{op:'read',worldId:'dkrc'})).status,400)
 assert.equal((await request(1-winner,{op:'harvest',index:0,revision:3})).status,409)
 assert.equal((await (await request(winner,{op:'harvest',index:0,revision:3})).json()).replayed,true)
 assert.deepEqual(await row(tickets[winner].token),after[winner])
 for(const [i,t] of tickets.entries()){
  const p=players[i],released=p.page.waitForResponse(x=>x.url()===url+'/api/world'&&x.request().postData()?.includes('account-release'))
  await p.page.getByRole('button',{name:'나가기',exact:true}).click();assert.equal((await released).status(),200);live.delete(t.token)
  assert.equal((await request(i,{op:'read'})).status,401)
  assert.equal(await p.page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
  assert.deepEqual(p.errors,[]);await p.context.close()
 }
 assert.equal((await release(other.token)).status,200);live.delete(other.token)
 console.log('PASS two password browsers: shared dig/plant/water/ripen/harvest; exactly one crop/+20 miles, seed debited once, lost ACK replay, private planted estate preserved, foreign world isolated')
}finally{
 await browser?.close()
 for(const token of live)await release(token).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await fixture.close()
}
