// Same login HTML, private module and SQL projections as the two-seat check.
// Ephemeral databases and loopback only. No staging configuration or live provider.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {serve} from './host.mjs'
import {browserLogin,pause,until} from './browser-login.mjs'

if(process.env.VERCEL_ENV||process.env.VERCEL||process.env.NODE_ENV==='production')throw Error('Local proof only')
const out='.local-only/account-launch/four'
const canvas=p=>p.page.locator('[aria-label="서버 이동 관찰 검수"] canvas')
const status=p=>p.page.getByText(/서버 확정 위치 관찰/)
const confirmed=(p,n)=>p.reads.at(-1)?.length===n
const groups={dkrc:['DKRC',[0,1,2,3,4]],janghowon:['장호원',[0,1,5,6]],healing:['힐링',[0,1,7,8]],boksul:['복슬',[0,1]]}
async function exercise(browser,id){
 const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,
  quotaPilot:true,serverHintPilot:true,launchPilot:prepareLaunch})
 let host,stage='prepare',errors=0,players=[]
 try{
  await f.quotaPreset('server');await f.serverHintGate(true)
  host=await serve(f)
  const login=browserLogin({browser,host,f,launch:true,onError:()=>errors++,wide:i=>id?i===1||i===2||i===3:i===0})
  const seats=id?groups[id][1].map(i=>[i,groups[id][0],groups[id][1].length]):
   [[4,'DKRC',5],[5,'장호원',4],[7,'힐링',4],[0,'복슬',2]]
  const n=seats.length
  stage='select'
  players=await Promise.all(seats.map(([i,world])=>login(i,world,true)))
  stage='private module'
  await Promise.all(players.map(p=>p.enter()))
  await Promise.all(players.map(p=>canvas(p).waitFor({timeout:28000})))
  stage='channel and baseline'
  await until(()=>players.every(p=>p.reads.length&&p.grants),14000)
  await Promise.all(players.map(p=>status(p).waitFor({timeout:16000})))
  for(const [i,p] of players.entries()){
   assert.equal(p.loaded.miles,2000)
   assert.equal(await p.page.getByLabel('내 마일').innerText({timeout:1800}),'2,000 마일')
   assert.match(await status(p).innerText(),new RegExp('/ '+seats[i][2]+'명'))
   if(!id)assert.ok(confirmed(p,0)&&p.firstChannels===1)
   assert.ok(p.renewals>=2)
  }
  if(!id){
   stage='duplicate and nonmember'
   for(const [index,code,text] of [[0,409,/이미 접속 중인 계정/],[5,401,/아이디·월드/]]){
    const extra=await login(index,'DKRC')
    await extra.page.getByText(text).waitFor({timeout:5500})
    assert.deepEqual(extra.denied,[code]);assert.equal(await canvas(extra).count(),0)
    await extra.page.context().close()
   }
  }
  stage='movement'
  const sender=players.find(p=>p.firstChannels===1)
  assert.ok(sender)
  const viewers=players.filter(p=>p!==sender)
  if(id)assert.deepEqual(players.map(p=>p.firstChannels).sort(),players.map((_,i)=>i+1))
  await sender.page.keyboard.down('ArrowDown')
  await pause(570);await sender.page.keyboard.up('ArrowDown')
  await until(()=>sender.acks.length,8000)
  const ack=sender.acks[0]
  assert.equal(ack.checkpointRevision,2)
  assert.equal(ack.replayed,false)
  assert.equal(host.stats.rest,1)
  stage='visibility'
  if(id){
   await until(()=>viewers.every(p=>confirmed(p,n-1)&&p.reads.at(-1).some(q=>
    q.serial===2&&Math.abs(q.body.z-ack.z)<.001&&Math.abs(q.body.x-ack.x)<.001)),6500)
   await Promise.all(viewers.map(p=>p.page.getByText('서버 확정 위치 관찰 · '+n+' / '+n+'명').waitFor({timeout:6000})))
   stage='peer models per observer'
   await Promise.all(viewers.map(p=>p.page.locator('[data-rendered-checkpoint="2"]').waitFor({timeout:6500})))
   assert.equal(host.socket.stats.delivered,n)
  }else{
   await pause(1300)
   assert.ok(players.every(p=>p.reads.every(peers=>peers.length===0)))
   assert.equal(host.socket.stats.delivered,1)
  }
  stage='proof'
  const picture=id?[viewers.find(p=>p===players[2])??viewers.find(p=>p===players[1])??viewers[0]]:players
  await Promise.all(picture.map((p,i)=>p.page.screenshot({path:out+'/'+(id||'isolated-'+i)+'.png'})))
  stage='exit'
  await Promise.all(players.map(p=>p.page.getByRole('button',{name:'나가기',exact:true}).click({timeout:5500})))
  await until(()=>host.stats.releases===seats.length,5000)
  assert.equal(host.stats.legacy,0)
  assert.equal(host.stats.profiles,seats.length)
  assert.equal(host.stats.modules,seats.length)
  assert.equal(host.socket.stats.denials,0)
  assert.ok(players.every(p=>p.denied.length===0))
  assert.equal(errors,0)
  const {used}=await f.quotaRpc('quota_status')
  assert.equal(used.moves,seats.length+1)
  assert.ok(used.messages<=40)
  console.log('PASS',id||'four isolated worlds with duplicate and nonmember denied',n,'logins, renewal and movement',used)
 }catch(e){
  console.error('FAIL',stage,e.name,e.stack?.match(/worlds-check.mjs:\d+/)?.[0],errors,host?.stats,host?.socket.stats,
   players.map(p=>[p.reads.map(a=>a.length),p.firstChannels,p.acks.length,p.denied]))
  process.exitCode=1
 }finally{
  await Promise.all(players.map(p=>p.page.context().close()))
  await host?.close()
  const counts=await f.counts()
  await f.close()
  assert.deepEqual(counts,{leases:0,assets:9,estates:15})
  console.log('PASS leases zero, assets nine, estates fifteen')
 }
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,headless:true,
 args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 const selected=process.argv[3]
 const cases=['isolated',...Object.keys(groups)]
 assert.ok(!selected||cases.includes(selected))
 for(const name of selected?[selected]:cases)await exercise(browser,name==='isolated'?null:name)
}finally{await browser.close()}
