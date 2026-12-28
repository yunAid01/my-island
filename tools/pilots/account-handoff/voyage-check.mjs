// Exercise the normal login, travel, combat and persistence path against a
// disposable local database. Never accept a hostname, env credentials or URL.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {serve} from './host.mjs'
import {browserLogin,until,pause} from './browser-login.mjs'
import {encounter,tripBudget} from './voyage-path.mjs'
import {monsterNumber} from '../../../src/world/monster-book.ts'
const groups={dkrc:['DKRC',[0,1,2,3,4]],janghowon:['장호원',[0,1,5,6]],healing:['힐링',[0,1,7,8]],boksul:['복슬',[0,1]]}
const id=process.argv[3]??'boksul'
assert.ok(Object.hasOwn(groups,id)&&!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.NODE_ENV!=='production')
const [label,seats]=groups[id],n=seats.length,budget=tripBudget(n)
const out='.local-only/account-launch/voyage'
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,
 quotaPilot:true,serverHintPilot:true,launchPilot:prepareLaunch})
let host,stage='prepare',pages=[]
const browsers=[],errors=[],start=Date.now()
const elapsed=()=>Math.round((Date.now()-start)/1000)
const mark=s=>{stage=s;console.log(id,s,elapsed())}
const attr=(p,k)=>p.page.locator('body').getAttribute('data-'+k,{timeout:3000}).catch(()=>null)
const all=fn=>Promise.all(pages.map(fn))
async function ready(fn,ms){
 await until(async()=>{
  if(errors.length||host.stats.releases>0)throw Error('Stopped')
  return (await all(fn)).every(Boolean)
 },ms)
}
const at=phase=>p=>attr(p,'trip').then(x=>x===phase)
async function capture(name,index=0){
 const {page}=pages[index]
 for(let i=0;i<3;i++){
  const png=await page.screenshot({timeout:13000})
  // DOM overlays alone survive a blank software canvas. Check a central
  // patch of the actual composite before keeping the unmodified screenshot.
  const drawn=name==='diagnostic'||await page.evaluate(async bytes=>{
   const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(bytes),v=>v.charCodeAt(0))]))
   const ctx=new OffscreenCanvas(64,64).getContext('2d')
   ctx.drawImage(bitmap,bitmap.width/2-70,bitmap.height/2-70,140,140,0,0,64,64)
   bitmap.close()
   return new Set(new Uint32Array(ctx.getImageData(0,0,64,64).data.buffer)).size>48
  },png.toString('base64'))
  if(drawn)return writeFile(out+'/'+id+'-'+name+'.png',png)
  console.log(id,'blank frame',name,i+1);await pause(1500)
 }
 throw Error('Blank frame')
}
// Use the same orbit gesture as on a phone to clear the tree next to the foe.
async function frame(p){
 const start=p.page.viewportSize().width*.68,mouse=p.page.mouse
 await mouse.move(start,210);await mouse.down()
 await mouse.move(start-202,296,{steps:5});await mouse.up()
}
const release=async count=>{
 await all(p=>p.page.getByRole('button',{name:'월드 나가기',exact:true}).click({timeout:9500}))
 await until(()=>host.stats.releases===count)
 await all(p=>p.page.context().close())
}
try{
 await mkdir(out,{recursive:true})
 await f.quotaPreset('voyage'+n);await f.serverHintGate(true)
 host=await serve(f,{play:true,main:true,voyage:true})
 // Separate browser processes keep one shader compilation from blocking
 // all other players' first frames and heartbeat processing on a shared GPU.
 while(browsers.length<n)browsers.push(await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,
  args:['--enable-gpu','--enable-unsafe-swiftshader','--disable-background-timer-throttling']}))
 const logins=browsers.map(browser=>browserLogin({browser,host,f,launch:true,onError:e=>errors.push(e.name)}))
 const enter=async()=>{
  pages=await Promise.all(seats.map((i,j)=>logins[j](i,label,true)))
  await all(p=>p.page.evaluate(()=>document.addEventListener('webglcontextlost',()=>{document.body.dataset.contextLost='1'},true)))
  await all(async(p,i)=>{await pause(i*3000);await p.enter()})
  await all(p=>p.page.locator('#game:not([hidden]) canvas#view').waitFor({timeout:54000}))
  await until(async()=> (await all(p=>p.page.locator('#linkState').getAttribute('data-drawn').then(x=>+x===n))).every(Boolean),24000)
 }
 mark('entry');await enter()
 assert.ok(pages.every(p=>p.loaded.miles===2000))
 await capture('home')
 mark('to dock')
 // Launch individually, with overlapping crossings and unchanged network deadlines.
 await all(async(p,i)=>{await pause(i*1800);await p.page.getByRole('button',{name:'화산섬 원정 · 20마일',exact:true}).click({timeout:6000})})
 await ready(at('crossing'),58000)
 mark('crossing');await pause(6900);await capture('crossing',n-1)
 await ready(at('battle'),72000)
 mark('field')
 await ready(async p=>await attr(p,'hp')===String(encounter.hp)&&p.reads.some(v=>v.length===n-1&&v.every(x=>x.body.zone==='lava')),25000)
 await ready(async p=>await p.page.locator('#use').filter({hasText:'공격'}).isVisible()&&
  Number(await p.page.locator('#linkState').getAttribute('data-drawn'))===n,15000)
 await all(frame);await pause(3900)
 await capture('field');await capture('field-mobile',n-1)
 const kills=encounter.hp
 for(let i=0;i<kills;i++){
  mark('swing '+(i+1))
  const p=pages[i%n],hp=kills-i
  const strike=p.page.locator('#use').filter({hasText:'공격'})
  await p.page.evaluate(()=>document.body.setAttribute('data-focus-swing',''))
  const before=p.acks.length
  for(let swing=0;swing<3&&p.acks.length===before;swing++){
   await p.page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
   await strike.click({timeout:6000})
   await until(()=>p.acks.length>before||errors.length||p.denied.length,2200).catch(()=>{})
   if(p.denied.length||errors.length)throw Error('Stopped')
  }
  await p.page.evaluate(()=>document.body.removeAttribute('data-focus-swing'))
  assert.equal(p.acks.length,before+1)
  await ready(q=>attr(q,'hp').then(v=>v===String(hp-1)),14000)
  if(i===Math.floor(kills/2)){
   await pages[0].page.locator('#use').filter({hasText:'♥ '+(hp-1)+'/'+kills}).waitFor({timeout:7500})
   await capture('fight')
  }
 }
 mark('rewards')
 await ready(at('reward'),14000)
 const balances=await all(p=>attr(p,'balance').then(Number))
 assert.ok(balances.every(v=>v>1980))
 await ready(async p=>!await p.page.locator('#use').filter({hasText:'공격'}).isVisible(),8000)
 await pause(1200);await capture('reward')
 assert.equal(host.stats.legacy,0)
 assert.ok(pages.every(p=>p.denied.length===0&&p.renewals>=2&&p.grants>=2))
 assert.ok((await all(p=>attr(p,'context-lost'))).every(v=>v===null))
 await release(n);pages=[]
 mark('grant expiry');await pause(22300)
 mark('re-entry');await enter()
 assert.ok(pages.every((p,i)=>p.loaded.miles===balances[i]&&p.loaded.book?.includes(monsterNumber('lava',encounter.slot))))
 await capture('return')
 assert.ok(pages.every(p=>p.denied.length===0))
 assert.ok((await all(p=>attr(p,'context-lost'))).every(v=>v===null))
 await release(n*2)
 const {used}=await f.quotaRpc('quota_status')
 assert.equal(used.messages,budget.messages);assert.equal(used.moves,budget.moves)
 assert.equal(errors.length,0);assert.equal(host.socket.stats.denials,0)
 assert.ok(elapsed()<600)
 console.log('PASS',id,n,'login, dock, voyage, field, shared encounter, rewards, book, re-entry',used,elapsed())
}catch(e){
 console.error('FAIL',stage,e.name,e.stack?.match(/voyage-check.mjs:\d+/)?.[0],errors.slice(0,3),host?.stats,elapsed())
 for(const p of pages){
  if(p.page.isClosed())continue
  console.error('stage',await attr(p,'local-step'),await attr(p,'trip'),await attr(p,'hp'),await attr(p,'local-failure'),
   await attr(p,'context-lost'),p.renewals,p.denied.slice(0,4),p.acks.length,p.grants,p.reads.at(-1)?.length,
   await p.page.locator('#linkState').getAttribute('data-drawn',{timeout:1000}).catch(()=>null))
 }
 if(pages[0]&&!pages[0].page.isClosed())await capture('diagnostic').catch(()=>{})
 process.exitCode=1
}finally{
 await Promise.all(browsers.map(b=>b.close()));await host?.close()
 const counts=await f.counts();await f.close()
 assert.deepEqual(counts,{leases:0,assets:9,estates:15})
}
