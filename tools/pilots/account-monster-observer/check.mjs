import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {monsterObserverAuthority} from './authority.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const fixture=await passwordFixture(process.argv[2],{huntPilot:true,checkpointPilot:true}),authority=monsterObserverAuthority(fixture)
const {outputFiles}=await build({entryPoints:['tools/pilots/account-monster-observer/panel.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:authority})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,target=authority.target,region=target.region
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const login=(i,worldId)=>go('/api/world',null,{op:'account-login',worldId,loginId:fixture.credentials[i].login,password:fixture.credentials[i].password})
const release=token=>go('/api/world',token,{op:'account-release'})
const read=token=>go('/api/hunt',token,{op:'read',region,seed:0}).then(r=>r.json())
const row=token=>fixture.rpc('read',{p_nonce:fixture.verify('Bearer '+token).nonce})
const hp=v=>v.monsters.find(m=>m.slot===target.slot).hp
const live=new Set(),players=[]
let browser,other
async function enter(i){
 const context=await browser.newContext({viewport:{width:390,height:540}})
 await context.route('**/*',route=>route.request().url().startsWith(url+'/')||route.request().url().startsWith('blob:'+url)?route.continue():route.abort())
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const replies=[];page.on('response',r=>{if(r.url()===url+'/private-entry.js'||r.url()===url+'/api/hunt')replies.push([new URL(r.url()).pathname,r.status()])})
 await page.goto(url)
 await page.getByLabel('아이디').fill(fixture.credentials[i].login)
 await page.getByLabel('암호').fill(fixture.credentials[i].password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.request().method()==='POST'&&r.status()===200)
 await page.getByRole('button',{name:'검수 입장'}).click()
 const ticket=await (await logged).json();live.add(ticket.token)
 assert.equal(ticket.worldId,'dkrc');assert.equal(ticket.gameReady,false)
 try{await page.getByText('공동 체력 '+target.hp+' / '+target.hp).waitFor({timeout:6000})}
 catch(e){console.log('Initial panel diagnostic',JSON.stringify({main:await page.locator('main').innerText(),error:await page.locator('form output').innerText(),visibility:await page.evaluate(()=>document.visibilityState),replies,errors:errors.length}));throw e}
 players.push({page,context,errors,ticket});return ticket
}
try{
 assert.equal((await go('/api/hunt',null,{op:'read',region,seed:0})).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const tickets=[await enter(1),await enter(4)]
 await mkdir('.local-only/account-monster-observer',{recursive:true})
 for(const p of players)await p.page.waitForFunction(()=>window.monsterFrame?.().visible&&window.monsterFrame().draws>0)
 await players[0].page.screenshot({path:'.local-only/account-monster-observer/alive.png'})
 assert.deepEqual(tickets.map(t=>t.role),[1,4]);console.log('Two real browser leases admitted')
 other=await (await login(7,'healing')).json();live.add(other.token)
 assert.equal((await go('/private-entry.js',other.token)).status,200)
 assert.equal(hp(await read(other.token)),target.hp)
 // From plaza, attempted strike cannot supply its own position or grant loot.
 const premature={op:'attack',region,seed:0,slot:target.slot,generation:0,sequence:1}
 assert.equal((await go('/api/hunt',tickets[0].token,premature)).status,409)
 assert.equal((await go('/api/hunt',tickets[0].token,{...premature,x:target.x,z:target.z})).status,400)
 assert.equal((await go('/api/hunt',tickets[0].token,{...premature,miles:999})).status,400)
 assert.equal((await go('/api/profile',tickets[0].token,{op:'save'})).status,404)
 assert.equal(hp(await read(tickets[0].token)),target.hp)
 const before=await Promise.all(tickets.map(t=>row(t.token)))
 await authority.guide(tickets.map(t=>t.token));console.log('Both actors reached field through bounded routes')
 const crossed=await Promise.all(tickets.map(t=>row(t.token)))
 for(const [i,r] of crossed.entries()){
  assert.equal(r.assets.state.home.miles,before[i].assets.state.home.miles-20)
  assert.deepEqual(r.estate,before[i].estate)
  assert.equal(r.assets.revision,before[i].assets.revision+1,'only paid crossing writes; walk has no profile writes')
 }
 for(let left=target.hp;left>0;left--){
  authority.tick(1000)
  const p=players[(target.hp-left)%2]
  await p.page.getByRole('button',{name:'공격',exact:true}).click()
  // Both independent browser views obtain matching canonical SQL HP.
  for(const client of players){
   await client.page.getByText('공동 체력 '+(left-1)+' / '+target.hp).waitFor({timeout:10000})
   await client.page.waitForFunction(hp=>window.monsterFrame?.().hp===hp&&window.monsterFrame().visible===(hp>0),left-1,{timeout:10000})
  }
  if(left===target.hp){
   await players[1].page.waitForFunction(()=>window.monsterFrame().hits>0&&window.monsterFrame().healthVisible)
   const replay=await go('/api/hunt',tickets[0].token,premature)
   assert.equal(replay.status,200);assert.equal((await replay.json()).replayed,true)
   assert.equal(hp(await read(tickets[1].token)),target.hp-1,'exact replay cannot apply a second hit')
   await players[1].page.screenshot({path:'.local-only/account-monster-observer/peer-hit.png'})
  }
 }
 await players[1].page.screenshot({path:'.local-only/account-monster-observer/dead.png'});console.log('Both actual WebGL monster views observed shared death');const dead=await Promise.all(tickets.map(t=>read(t.token)))
 assert.ok(dead.every(r=>hp(r)===0&&r.pending.kills===1&&r.pending.miles>0))
 assert.equal(hp(await read(other.token)),target.hp,'foreign world encounter unchanged')
 const earned=dead.map(r=>r.pending.miles)
 authority.tick(50001)
 for(const p of players)await p.page.waitForFunction(hp=>window.monsterFrame?.().hp===hp&&window.monsterFrame().generation===1&&window.monsterFrame().visible,target.hp,{timeout:10000})
 await players[1].page.screenshot({path:'.local-only/account-monster-observer/respawn.png'})
 const next=(await read(tickets[0].token)).nextSequence
 assert.equal((await go('/api/hunt',tickets[0].token,{...premature,sequence:next})).status,409)
 assert.equal(hp(await read(tickets[1].token)),target.hp)
 const attempts=[]
 await players[0].page.route(url+'/api/hunt',async route=>{
  const raw=route.request().postData(),command=JSON.parse(raw)
  if(command.op!=='redeem')return route.continue()
  attempts.push(raw)
  if(attempts.length===1){const actual=await route.fetch();assert.equal(actual.status(),200);return route.abort()}
  return route.continue()
 })
 await players[0].page.getByRole('button',{name:'보상 받기',exact:true}).click()
 await players[0].page.getByText('연결 확인 후 같은 요청을 재시도해 주세요.').waitFor()
 await players[0].page.getByRole('button',{name:'같은 요청 재시도',exact:true}).click()
 await players[0].page.getByText(/보상 확인 · 잔액/).waitFor()
 assert.equal(attempts.length,2);assert.equal(attempts[0],attempts[1])
 await players[1].page.getByRole('button',{name:'보상 받기',exact:true}).click()
 await players[1].page.getByText(/보상 확인 · 잔액/).waitFor()
 for(const [i,t] of tickets.entries()){
  const r=await row(t.token)
  assert.equal(r.assets.state.home.miles,crossed[i].assets.state.home.miles+earned[i])
  assert.deepEqual(r.estate,crossed[i].estate)
  assert.equal((await read(t.token)).pending.kills,0)
  const p=players[i],released=p.page.waitForResponse(x=>x.url()===url+'/api/world'&&x.request().postData()?.includes('account-release'))
  await p.page.getByRole('button',{name:'나가기',exact:true}).click()
  assert.equal((await released).status(),200);live.delete(t.token)
  assert.equal((await go('/api/hunt',t.token,{op:'read',region,seed:0})).status,401)
  assert.equal(await p.page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
  assert.deepEqual(p.errors,[]);await p.context.close()
 }
 assert.equal((await release(other.token)).status,200);live.delete(other.token)
 assert.equal((await fixture.counts()).leases,0)
 console.log('PASS two actual password browser panels: '+target.hp+' shared HP to 0; two real paid travel routes; each contributor rewarded once after exact dropped-ACK replay; foreign world unaffected; no generic profile save')
}finally{
 await browser?.close()
 for(const token of live)await release(token).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await fixture.close()
}
