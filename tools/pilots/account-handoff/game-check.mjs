// Launch the actual island main loop, never the standalone checkpoint viewer.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {serve} from './host.mjs'
import {browserLogin,until,pause} from './browser-login.mjs'
const groups={dkrc:['DKRC',[0,1,2,3,4]],janghowon:['장호원',[0,1,5,6]],healing:['힐링',[0,1,7,8]],boksul:['복슬',[0,1]]}
const id=process.argv[3]??'boksul'
const isolated=id==='isolated'
const [label,seats]=isolated?['',[4,5,7,0]]:groups[id]
const out='.local-only/account-launch/main'
assert.ok(!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.NODE_ENV!=='production')
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,
 quotaPilot:true,serverHintPilot:true,launchPilot:prepareLaunch})
let browser,host,stage='prepare',pages=[]
const errors=[]
const canvas=p=>p.page.locator('#game:not([hidden]) canvas#view')
try{
 await mkdir(out,{recursive:true})
 await f.quotaPreset('server');await f.serverHintGate(true)
 host=await serve(f,{play:true,main:true})
 browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,headless:true,
  args:['--enable-gpu','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 const login=browserLogin({browser,host,f,launch:true,onError:e=>errors.push(e.name)})
 stage='login'
 pages=await Promise.all(seats.map((i,j)=>login(i,isolated?Object.values(groups)[j][0]:label,true)))
 for(const p of pages){
  p.hints=0
  p.page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
   if(typeof payload==='string'&&JSON.parse(payload).event==='broadcast')p.hints++
  }))
 }
 stage='main'
 const start=Date.now()
 await Promise.all(pages.map(p=>p.enter()))
 await Promise.all(pages.map(p=>Promise.race([canvas(p).waitFor({timeout:52000}),p.page.waitForSelector('body[data-local-failure]',{state:'attached',timeout:53000}).then(()=>{throw Error('join')})])))
 console.log('entry ms',Date.now()-start)
 stage='render'
 const full=async p=>await p.page.locator('#linkState').getAttribute('data-drawn')===String(isolated?1:seats.length)
 await until(async()=> (await Promise.all(pages.map(full))).every(Boolean),30000)
 assert.ok(pages.every(p=>p.loaded.miles===2000&&p.grants&&p.renewals>=2))
 for(const p of pages)assert.equal(await p.page.getByLabel('서버 이동 관찰 검수').count(),0)
 await pages[0].page.screenshot({path:out+'/'+id+'-arrival.png'})
 if(isolated){
  stage='reject duplicate and nonmember'
  for(const [index,code,reason] of [[0,409,/이미 접속 중인 계정/],[5,401,/아이디·월드/]]){
   const extra=await login(index,'DKRC')
   await extra.page.getByText(reason).waitFor({timeout:6500})
   assert.deepEqual(extra.denied,[code]);assert.equal(await canvas(extra).count(),0)
   await extra.page.context().close()
  }
 }
 stage='movement'
 const a=pages.find(p=>p.firstChannels===1)??pages.at(-1)
 assert.ok(a)
 const viewers=pages.filter(p=>p!==a)
 await a.page.keyboard.down('ArrowDown')
 await pause(2080)
 await a.page.keyboard.up('ArrowDown')
 await until(()=>a.acks.length>0,14000)
 if(!isolated){
  const ack=a.acks[0]
  await until(async()=> (await Promise.all(viewers.map(async p=>await p.page.locator('#linkState').getAttribute('data-moved')===String(pages.indexOf(a))))).every(Boolean),16000)
  for(const p of viewers)assert.ok(p.reads.some(v=>v.some(q=>q.role===pages.indexOf(a)&&q.serial===ack.checkpointRevision&&
   Math.hypot(q.body.x-ack.x,q.body.z-ack.z)<.001)))
 }
 stage='capture'
 await pages[0].page.screenshot({path:out+'/'+id+'-wide.png'})
 await pages.at(-1).page.screenshot({path:out+'/'+id+'-narrow.png'})
 stage='renew'
 await until(()=>pages.every(p=>p.grants>1),21000)
 if(isolated){
  assert.ok(pages.every(p=>p.reads.length&&p.reads.every(v=>v.length===0)&&p.channels===1))
  // REST is the sender. Exactly the moving browser receives its own room's hint.
  assert.equal(host.socket.stats.delivered,1)
  assert.equal(a.hints,1)
  assert.ok(viewers.every(p=>p.hints===0))
 }
 assert.ok(pages.every(p=>!p.denied.length))
 assert.equal(host.stats.releases,0);assert.equal(host.socket.stats.denials,0)
 assert.equal(errors.length,0)
 assert.equal(host.stats.legacy,0)
 stage='release'
 await Promise.all(pages.map(p=>p.page.getByRole('button',{name:'월드 나가기',exact:true}).click({timeout:8000})))
 await until(()=>host.stats.releases===seats.length)
 const {used}=await f.quotaRpc('quota_status')
 assert.ok(used.messages<=40)
 console.log('PASS',id,seats.length,'main, models, movement, renewal, release',used)
}catch(e){
 console.error('FAIL',stage,e.name,e.stack?.match(/game-check.mjs:\d+/)?.[0],errors.slice(0,4),host?.stats,host?.socket.stats)
 for(const p of pages)console.error('status',p.denied.slice(0,8),p.grants,p.acks.length,p.reads.at(-1)?.length,
  await p.page.locator('#linkState').getAttribute('data-drawn',{timeout:900}).catch(()=>null),
  await p.page.locator('body').getAttribute('data-local-failure',{timeout:900}).catch(()=>null),
  await p.page.locator('body').getAttribute('data-local-step',{timeout:900}).catch(()=>null))
 process.exitCode=1
}finally{
 await browser?.close();await host?.close()
 const counts=await f.counts();await f.close()
 assert.deepEqual(counts,{leases:0,assets:9,estates:15})
}
