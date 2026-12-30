import {browserLogin} from '../account-handoff/browser-login.mjs'
import {serve} from '../account-handoff/host.mjs'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {startPrivate,localPrivate} from './local-private.mjs'
import {chromium} from 'playwright'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
let rpc,now=Date.now(),saved
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,quotaPilot:true,serverHintPilot:true,launchPilot:async(db,ids)=>{rpc=await startPrivate(db,ids)}})
let host,browser
try{
 await f.quotaPreset('server');await f.serverHintGate(true)
 const privateLife=localPrivate(f,rpc,mkdtempSync(tmpdir()+'/qa-private-'),()=>now)
 host=await serve(f,{play:true,main:true,privateLife})
 console.log('host ready')
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 for(const step of [0,1,2,3]){
 const mobile=step===1,other=step===2
 const login=browserLogin({browser:{newContext:o=>browser.newContext({...o,viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile})},host,f,launch:true,onError:e=>console.log('pageerror',e.name,e.message.slice(0,90))})
 const {page,enter}=await login(other?1:0,'복슬',true)
 let state,token
 page.on('response',async r=>{
  const path=new URL(r.url()).pathname
  if(path.startsWith('/api/')&&r.request().method()==='POST'){
   const op=r.request().postDataJSON()?.op
   if(!['account-peers','account-scene-move','account-renew'].includes(op)||!r.ok())console.log(step,path,op,r.status())
   if(r.ok()&&op==='life-read')state=(await r.json()).state
   if(r.ok()&&op==='account-login')token=(await r.json()).token
  }
 })
 await enter()
 await page.getByRole('button',{name:'내 생활공방'}).waitFor({timeout:90000}).catch(async e=>{console.log('step',await page.locator('body').getAttribute('data-local-step'),await page.locator('body').getAttribute('data-local-failure'));throw e})
 const call=async(channel,body,t=token)=>fetch(host.url+'/api/'+channel,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify(body)})
 assert.equal((await call('private-photos',{op:'load'},'invalid')).status,401)
 assert.equal((await call('profile',{op:'life-read',role:0})).status,400)
 const current=await (await call('profile',{op:'life-read'})).json()
 state=current.state
 assert.deepEqual(state.home.fruit,other?[1,2,3]:[1,2,3,4,5,6,7,8])
 if(!other){
  assert.equal(state.home.woods.picked[255],100)
  assert.equal(state.home.petRack.wearing.boksul,60)
  assert.equal(state.home.isles['fish.carp'],3)
  assert.equal(state.wardrobe.wearing,153)
  assert.equal(state.fish[fish.at(-1).name].count,1)
 }
 console.log('loaded',step,state.home.miles)
 if(step>=2){
  const snapshot=await (await call('private-photos',{op:'load'})).json()
  assert.equal(snapshot.album.photos.length,other?0:1)
  if(other)assert.equal(state.home.miles,130)
  else {assert.equal(state.home.miles,30);assert.equal(state.home.levels[0],1);assert.equal(snapshot.album.photos[0].image,saved)}
 }else{
 const album=page.locator('.photoPilotDialog')
 const press=async name=>{const b=page.getByRole('button',{name,exact:true});if(mobile)await b.tap();else await b.click()}
 await press('내 생활공방')
 const panel=page.getByRole('dialog',{name:'내 생활공방'})
 const check=async text=>panel.getByText(text,{exact:false}).first().waitFor()
 async function action(title,after){
  const target=panel.getByRole('button',{name:title,exact:true})
  if(mobile)await target.tap();else await target.click()
  await check(after);console.log('verified',title)
 }
 if(!mobile){
  await action('노을 벤치 구매 · 25마일','잔액 105마일')
  await action('노을 벤치 빈자리 배치','노을 벤치 회전')
  await action('튤립 상자 구매 · 15마일','잔액 90마일')
  await action('튤립 상자 빈자리 배치','튤립 상자 회전')
  await action('튤립 상자 회전','90°')
  await action('귤빛돔 넣기','귤빛돔 꺼내기')
  await action('서리뿔풍뎅이 기증','곤충 기증 · 1종')
  await action('도토리 참나무 심기','도토리 참나무 물 주기')
  await action('도토리 참나무 물 주기','물 주기 완료')
  await action('증축 · 60마일과 나무 3개','증축 중')
 }else{
  for(const item of ['잔액 30마일','노을 벤치 회전','90°','귤빛돔 꺼내기','곤충 기증 · 1종','물 주기 완료','증축 중'])await check(item)
  await action('완공 확인','내 집 · 1단계')
  await action('귤빛돔 꺼내기','개인 수조 · 0 / 8')
  await action('노을 벤치 회수','노을 벤치 빈자리 배치')
 }
 await press('공방 닫기')
 if(!mobile){
  await press('카메라 설치');await press('3초 촬영')
  await page.getByText('사진을 앨범에 저장했어요!').waitFor()
 }
 await press('사진관')
 const pick=album.locator('.photoPilotGrid button').first()
 if(mobile)await pick.tap();else await pick.click()
 const image=await album.locator('.photoPilotEdit img').getAttribute('src')
 if(!mobile){
  saved=image;await press('집 액자 선택')
  await album.getByText('집 액자 내리기').waitFor()
 }else{
  assert.ok(saved===image)
  await album.getByText('집 액자 내리기').waitFor()
  await album.getByRole('button',{name:'닫기',exact:true}).tap()
 }
 }
 const release=await call('world',{op:'account-release'})
 assert.equal(release.status,200);console.log('release',release.status)
 await page.context().close()
 assert.notEqual((await call('private-photos',{op:'load'})).status,200)
 now+=1800001
 }
 console.log('PASS private PC-mobile-other-PC')
}finally{await browser?.close();await host?.close();await f.close()}
