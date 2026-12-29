import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareWorlds} from '../account-five-scene/local.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {exampleSource} from '../account-launch/example.mjs'
import {serve} from './host.mjs'
import {browserLogin,pause,until} from './browser-login.mjs'
if(process.env.VERCEL_ENV||process.env.VERCEL)throw Error('Local proof only')
const launch=process.argv[3]==='--launch'
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,quotaPilot:true,serverHintPilot:true,launchPilot:launch?prepareLaunch:undefined})
const out=launch?'.local-only/account-launch':'.local-only/account-handoff'
let host,browser,stage='prepare',errors=0
try{
 if(!launch)await prepareWorlds(f)
 await f.quotaPreset('scene');await f.serverHintGate(true)
 host=await serve(f);await mkdir(out,{recursive:true})
 browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,headless:true,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 stage='legacy admission fallback'
 const login=browserLogin({browser,host,f,launch,onError:()=>errors++})
 host.stats.previewOff=true
 const original=await login(6,'장호원')
 await until(()=>host.stats.releases===1)
 assert.equal(host.stats.modules,0)
 await original.page.context().close()
 stage='denied profile'
 host.stats.previewOff=false;host.stats.refuse=true
 const refused=await login(5,'장호원')
 await until(()=>host.stats.releases===2)
 await refused.page.getByText(/검수 월드에 연결하지 못했어요/).waitFor({timeout:4000})
 assert.equal(host.stats.modules,0)
 await refused.page.context().close()
 host.stats.refuse=false
 console.log('PASS original confirmation and refused profile each release without serving a module')
 stage='two private scenes'
 const canvas=p=>p.page.locator('[aria-label="서버 이동 관찰 검수"] canvas')
 const [a,b]=launch?await Promise.all([login(0,'DKRC',true),login(1,'DKRC',true)]):[await login(0),await login(1)]
 if(launch){await a.enter();await pause(450);await b.enter()}
 await Promise.all([a,b].map(p=>canvas(p).waitFor({timeout:45000})))
 await until(()=>a.reads.length&&b.reads.length&&host.socket.stats.joins>=3)
 await Promise.all([a,b].map(p=>p.page.getByText(/서버 확정 위치 관찰/).waitFor({timeout:12000})))
 if(launch){
  stage='launch appearance and balance'
  for(const [i,p] of [a,b].entries()){
   const {character,profile}=exampleSource([null,null])[i]
   assert.deepEqual(p.loaded,{character,miles:2000,wardrobe:profile.wardrobe,petRack:profile.home.petRack})
   assert.equal(await p.page.getByLabel('내 마일').innerText({timeout:2000}),'2,000 마일')
  }
  console.log('PASS both private scenes show 2,000 miles with correct private character, outfit and pet inventory responses')
 }
 const [sender,observer]=b.channels===2?[a,b]:[b,a]
 const initial=observer.reads[0][0]
 assert.ok(initial)
 stage='movement ACK'
 const before=observer.grants
 await sender.page.keyboard.down('ArrowDown')
 await pause(600);await sender.page.keyboard.up('ArrowDown')
 await until(()=>sender.acks.length,8000)
 const ack=sender.acks[0]
 assert.ok(!ack.replayed&&ack.checkpointRevision>initial.serial&&!('checkpointHint' in ack)&&!('checkpointProof' in ack))
 assert.ok(Math.abs(ack.z-initial.body.z)>.05)
 stage='signed invalidation'
 await until(()=>observer.reads.at(-1)?.some(q=>q.serial===ack.checkpointRevision&&Math.abs(q.body.z-ack.z)<.001),5000)
 assert.equal(observer.grants,before)
 assert.equal(host.stats.rest,1);assert.equal(host.socket.stats.broadcasts,1)
 assert.equal(host.socket.stats.denials,0)
 stage='rendered checkpoint'
 await observer.page.waitForFunction(n=>document.querySelector('[data-rendered-checkpoint]')?.dataset.renderedCheckpoint===String(n),
  ack.checkpointRevision,{polling:80,timeout:5500})
 console.log('PASS movement ACK, one private REST mock, signed invalidation followed by new snapshot before baseline')
 stage='scene and exit'
 for(const [i,p] of [a,b].entries()){
  await p.page.getByText(/서버 확정 위치 관찰 · 2 \/ 5명/).waitFor({timeout:5500})
  assert.equal(await p.page.evaluate(()=>sessionStorage.length+localStorage.length+document.cookie.length),0)
  await p.page.screenshot({path:out+(i?'/mobile.png':'/desktop.png')})
 }
 await a.page.getByRole('button',{name:'나가기',exact:true}).click({timeout:5500})
 await until(()=>host.stats.releases===3)
 stage='lost connection without retry'
 const issued=b.grants
 host.socket.dropAll()
 await until(()=>host.stats.releases===4,4200)
 assert.equal(b.grants,issued)
 assert.equal(await canvas(b).count(),0)
 assert.equal(host.stats.modules,2);assert.equal(host.stats.profiles,2);assert.equal(host.stats.legacy,0);assert.equal(errors,0)
 assert.equal(await canvas(a).count(),0)
 const {used}=await f.quotaRpc('quota_status')
 assert.ok(used.reads<=10&&used.moves===3&&used.grants<=6&&used.messages===15&&used.authChecks<=30)
 console.log('PASS private scene and exit, no legacy entry; synthetic reservation',used)
}catch(e){
 console.error('FAIL',stage,e.name,e.stack?.match(/check\.mjs:(\d+)/)?.[1],errors,host?.stats,host?.socket.stats)
 process.exitCode=1
}finally{
 await browser?.close();await host?.close()
 const counts=await f.counts()
 await f.close()
 console.log('Final lease count',counts.leases)
 assert.equal(counts.leases,0)
}
