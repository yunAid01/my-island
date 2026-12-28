// Independent browser sessions at the normal login page, one disposable database.
// No outbound credentials, remote signing, deployed routes or preloaded tools.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {serve} from './host.mjs'
import {browserLogin,pause,until} from './browser-login.mjs'

const worlds=['DKRC','장호원','힐링','복슬']
const selected=Number(process.argv[3]??3)
const main=process.argv[4]==='main'
assert.ok(worlds[selected]&&!process.env.VERCEL&&!process.env.VERCEL_ENV)
const out='.local-only/account-launch/'+(main?'main':'play')
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,
 quotaPilot:true,serverHintPilot:true,launchPilot:prepareLaunch})
let browser,host,stage='prepare',errors=0
const pages=new Set()
const button=(p,name)=>p.page.getByRole('button',{name,exact:true})
const visible=(p,t)=>p.page.getByText(t,{exact:true}).waitFor({timeout:13000})
const field=p=>p.page.getByLabel('공동 풍차밭',{exact:true})
const money=async(p,n)=>{await until(async()=>await p.page.getByLabel('내 마일').innerText({timeout:1200})===n.toLocaleString('ko-KR')+' 마일',8500)}
async function leave(p){
 const n=host.stats.releases
 await button(p,main?'월드 나가기':'나가기').click({timeout:8000})
 await until(()=>host.stats.releases===n+1)
 await p.page.context().close();pages.delete(p)
}
try{
 await mkdir(out,{recursive:true})
 await f.quotaPreset('server');await f.serverHintGate(true)
 host=await serve(f,{play:true,main})
 browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,headless:true,
  args:['--enable-gpu','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 const login=browserLogin({browser,host,f,launch:true,onError:()=>errors++})
 const enter=async(i,w)=>{
  const p=await login(i,worlds[w]);pages.add(p)
  if(main)await p.page.locator('#game:not([hidden]) #view').waitFor({timeout:48000})
  else await p.page.getByText(/서버 확정 위치 관찰/).waitFor({timeout:35000})
  await button(p,'풍차밭').click({timeout:4500})
  await field(p).waitFor({timeout:5000})
  return p
 }
 stage='new player'
 const a=await enter(0,selected)
 await money(a,2000)
 await visible(a,'1번 · 빈 밭')
 assert.equal(a.loaded.miles,2000)
 stage='tools'
 await button(a,'삽 들기').click({timeout:5000})
 await visible(a,'삽 사용 중')
 await button(a,'씨앗 5마일').click({timeout:5000})
 await money(a,1995)
 stage='walk to plot and dig'
 await button(a,'밭으로 이동').click({timeout:5000})
 await button(a,'갈기').click({timeout:40000})
 await visible(a,'1번 · 갈린 밭')
 stage='plant with lost reply'
 let lost=0
 await a.page.route(host.url+'/api/world',async r=>{
  if(r.request().method()!=='POST'||r.request().postDataJSON()?.command?.op!=='plant')return r.continue()
  if(++lost===1){const response=await r.fetch();if(response.status()===200)return r.abort();return r.fulfill({response})}
  return r.continue()
 })
 await button(a,'심기').click({timeout:14000})
 await visible(a,'1번 · 물 필요')
 assert.equal(lost,2)
 stage='watering'
 await button(a,'물뿌리개 40마일').click({timeout:12000});await money(a,1955)
 await button(a,'물주기').click({timeout:13000})
 await visible(a,'1번 · 성장 중')
 await a.page.screenshot({path:out+'/'+selected+'-garden.png'})
 stage='same world observer'
 const b=await enter(1,selected)
 await visible(b,'1번 · 성장 중');await money(b,2000)
 await leave(a);await leave(b)
 // A different lease cannot receive a channel until the old 20s grant and
 // the server's two-second safety margin have elapsed.
 await pause(22200)
 stage='other world after exit'
 const other=await enter(0,(selected+1)%4)
 await visible(other,'1번 · 빈 밭');await money(other,1955)
 await visible(other,'물뿌리개 사용 중')
 assert.deepEqual(other.loaded.character,a.loaded.character)
 assert.deepEqual(other.loaded.wardrobe,a.loaded.wardrobe)
 assert.deepEqual(other.loaded.petRack,a.loaded.petRack)
 await leave(other)
 await pause(22200)
 stage='re-entry'
 const again=await enter(0,selected)
 await visible(again,'1번 · 수확 가능');await money(again,1955)
 await visible(again,'물뿌리개 사용 중')
 await button(again,'밭으로 이동').click({timeout:5000})
 await button(again,'수확').click({timeout:40000})
 await visible(again,'1번 · 빈 밭');await money(again,1975)
 await visible(again,'당근 1 · 씨앗 0')
 await leave(again)
 assert.equal(errors,0);assert.equal(host.stats.legacy,0)
 const {used}=await f.quotaRpc('quota_status')
 console.log('PASS',worlds[selected],main?'main':'observer','login, dig, seed, lost reply, water, independent peer, cross-world balance, re-entry, harvest',used)
}catch(e){
 console.error('FAIL',stage,e.name,e.stack?.match(/play-check.mjs:\d+/)?.[0],errors,host?.stats)
 for(const p of pages)console.error('scope',p.denied,'grants',p.grants,'acks',p.acks.length,'gate',await field(p).getAttribute('data-gate',{timeout:900}).catch(()=>null))
 process.exitCode=1
}finally{
 await browser?.close();await host?.close()
 const counts=await f.counts()
 await f.close()
 assert.deepEqual(counts,{leases:0,assets:9,estates:15})
}
