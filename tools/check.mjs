import {capture} from './motion-capture.mjs'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {perform,settlement} from '../src/world/settlement.ts'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
// Replace only the database transport. No cloud keys or real player data in CI.
const saves=new Map()
const field=settlement(null)
field.can=true
const collected=[[0,0,0],[0,0,0]]
let gardenRevision=0
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,opts)=>{
 if(String(url).endsWith('/rest/v1/rpc/island_garden_v1')){
  const {command,player}=JSON.parse(opts.body)
  const now=Date.now()
  let changed=false
  if(command.op==='seed'&&!gardenRevision){field.plots=command.plots;changed=true}
  if(command.index!==undefined&&JSON.stringify(field.plots[command.index])===JSON.stringify(command.expected)){
   changed=perform(field,{type:command.op,i:command.index,crop:command.crop},now+(command.op==='water'?900:0))
   if(changed&&command.op==='harvest')collected[player][command.expected.crop]++
  }
  if(changed)gardenRevision++
  return Response.json({revision:gardenRevision,receipts:collected[player],now,plots:gardenRevision?field.plots:null,changed})
 }
 if(!String(url).endsWith('/rest/v1/rpc/island_profile_v1'))return originalFetch(url,opts)
 const {player,expected_revision,new_state}=JSON.parse(opts.body)
 const row=saves.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'||req.url==='/api/profile'||req.url==='/api/garden'){
  let body=''
  for await(const part of req)body+=part
  req.body=body
  res.status=n=>{res.statusCode=n;return res}
  return req.url==='/api/game'?game(req,res):req.url==='/api/garden'?garden(req,res):profile(req,res)
 }
 res.setHeader('Content-Type','text/html')
 res.end(await readFile('dist/index.html'))
}).listen(4173,'127.0.0.1')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 await capture(browser)
 const clients=await Promise.all([0,1].map(async role=>{
  const page=await browser.newPage({viewport:{width:480,height:680}})
  await page.goto('http://127.0.0.1:4173/')
  if(role)await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),can:true})
  await page.selectOption('#mode',String(role))
  await page.fill('#pass',process.env.ISLAND_PASS)
  await page.click('#login form button')
  return page
 }))
 try{
  await Promise.all(clients.map(async (page,i)=>{
   await page.waitForFunction(name=>document.querySelector('#linkState')?.textContent.includes(name+' · 함께 산책 중'),i?'윤꾸익':'박꾸익',{timeout:75000})
   assert.equal(await page.isVisible('#switch'),false)
  }))
  console.log('paired sessions exchanged positions')
  const [host,guest]=clients
  await host.click('#chatToggle')
  await host.fill('#chatPanel input','같이 얼음섬 갈까?')
  await host.press('#chatPanel input','Enter')
  await guest.waitForFunction(()=>document.querySelector('.speech.role0 span')?.textContent==='같이 얼음섬 갈까?')
  await host.waitForFunction(()=>document.querySelector('#chatPanel em')?.textContent==='전달됨')
  await host.keyboard.press('Escape')
  await guest.click('#chatToggle')
  assert.equal(await guest.locator('#chatPanel li.role0 span').innerText(),'같이 얼음섬 갈까?')
  await guest.fill('#chatPanel input','응! 같이 가자 🐾')
  await guest.click('#chatPanel button[type=submit]')
  await host.waitForSelector('#chatToggle:text("대화 1")')
  await host.click('#chatToggle')
  await host.waitForSelector('#chatPanel li.role1 span:visible')
  assert.deepEqual(await host.locator('#chatPanel li.role1 span').allInnerTexts(),['응! 같이 가자 🐾'])
  await guest.waitForFunction(()=>document.querySelector('#chatPanel em')?.textContent==='전달됨')
  await host.screenshot({path:'screen-chat-reply.jpg'})
  await Promise.all(clients.map(p=>p.keyboard.press('Escape')))
  await host.click('#satchel')
  await host.click('#fishBook [data-tool="net"]')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.equal(saves.get(0)?.state.tool,'net')
  await guest.waitForSelector('#linkState[data-tool="net"]')
  const controlBounds=()=>host.locator('#tools,#satchel').evaluateAll(buttons=>buttons.map(button=>{
   const {x,y,width,height}=button.getBoundingClientRect()
   return [x,y,width,height]
  }))
  const beforePlay=await controlBounds()
  assert.equal(beforePlay.length,2)
  await host.click('#play')
  await host.click('[data-game=swing]')
  await guest.waitForFunction(()=>document.querySelector('#linkState').textContent.includes('그네'))
  assert.deepEqual(await controlBounds(),beforePlay,'swing must not move the gear controls')
  await host.click('#play')
  assert.deepEqual(await controlBounds(),beforePlay,'ending a swing must keep the controls in place')
  const openField=async p=>{
   await p.click('#tools')
   await p.click('[data-job="tab0"]')
  }
  const doJob=async (actor,observer,job)=>{
   console.log('two players, job',job)
   const seen=observer.waitForFunction(action=>{
    const peer=document.querySelector('#linkState').dataset
    return peer.action===action&&peer.plot==='0'&&Math.abs(Number(peer.x)+17.5)<.15&&Math.abs(Number(peer.z)-12.94)<.15
   },job,{timeout:90000,polling:'raf'})
   await Promise.all([seen,actor.click('[data-job="'+job+'0"]')])
   await actor.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:60000})
  }
  await openField(host)
  await doJob(host,guest,'dig')
  await openField(host)
  await doJob(host,guest,'plant')
  await openField(guest)
  await guest.waitForSelector('#studio article:has-text("당근 씨앗")')
  await guest.screenshot({path:'screen-shared-garden.jpg'})
  await doJob(guest,host,'water')
  assert.ok(field.plots[0].watered>0)
  await Promise.all(clients.map(openField))
  await Promise.all(clients.map(p=>p.waitForSelector('#studio article:has-text("자라는 중")')))
  const seconds=await Promise.all(clients.map(p=>p.locator('#studio article span').first().innerText()))
  const counts=seconds.map(s=>Number(s.match(/(\d+)초/)?.[1]))
  assert.ok(Math.abs(counts[0]-counts[1])<=2,'growth timer mismatch '+seconds.join(' / '))
  console.log('both players growing the same carrot',seconds)
  await Promise.all(clients.map(p=>p.waitForSelector('[data-job="harvest0"]',{timeout:70000})))
  await guest.keyboard.press('Escape')
  await doJob(host,guest,'harvest')
  await openField(guest)
  await guest.waitForSelector('[data-job="dig0"]')
  await guest.keyboard.press('Escape')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.deepEqual(saves.get(0).state.receipts,[1,0,0])
  assert.deepEqual(saves.get(0).state.home.stock,[1,0,0])
  assert.deepEqual(saves.get(1).state.home.stock,[0,0,0])
  console.log('both clients saw plot 1 and partner actions, exactly one harvest')
  await host.click('#mapBtn')
  await host.click('#chart [data-id=ice]')
  await host.click('#board')
  await guest.waitForSelector('#together[open]')
  assert.match(await guest.innerText('#together'),/얼음섬/)
  await guest.click('#together button:first-of-type')
  await Promise.all(clients.map(page=>page.waitForFunction(()=>document.querySelector('#place').textContent==='얼음섬',null,{timeout:130000})))
  await clients[0].screenshot({path:'screen-pair.jpg'})
  await host.click('#leave')
  await host.waitForSelector('#login:visible')
  assert.equal(saves.get(0)?.state.spot.zone,'ice')
  const phone=await browser.newPage({viewport:{width:390,height:844}})
  try{
   await phone.goto('http://127.0.0.1:4173/')
   await phone.selectOption('#mode','0')
   await phone.fill('#pass',process.env.ISLAND_PASS)
   await phone.click('#login form button')
   await phone.waitForSelector('#game:visible',{timeout:60000})
   assert.equal(await phone.innerText('#place'),'얼음섬')
   await phone.waitForSelector('#linkState[data-zone=ice]')
   await guest.waitForSelector('#linkState[data-zone=ice][data-tool=net]')
   await phone.waitForFunction(()=>JSON.parse(localStorage.getItem('kkuik.profile.v1.0'))?.state.home.stock[0]===1)
   await phone.click('#satchel')
   assert.equal(await phone.getAttribute('#fishBook [data-tool="net"]','aria-pressed'),'true')
   assert.equal(await phone.getAttribute('#fishBook [data-item=carrot]','data-count'),'1')
   await phone.screenshot({path:'screen-profile-resume.jpg'})
   console.log('chat delivered in both directions, inventory and island restored on a fresh client')
  }finally{await phone.close()}
 }finally{await Promise.all(clients.map(p=>p.close()))}
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('http://127.0.0.1:4173/')
  await page.fill('#pass',process.env.ISLAND_PASS)
  await page.click('#login form button')
  await page.waitForSelector('#game',{timeout:60000})
  await page.click('#residents')
  assert.deepEqual(await page.locator('.neighborList strong').allTextContents(),['강','박','민','효선'])
  await page.screenshot({path:'screen-residents-'+width+'.jpg'})
  await page.locator('.neighborList .visit').first().click()
  await page.waitForSelector('#neighborPanel .letter')
  assert.equal(await page.innerText('#neighborName'),'강')
  assert.equal(await page.innerText('#neighborPanel .letter'),'부탁 받기')
  await page.waitForSelector('#neighborPanel .outfit')
  await page.click('#neighborPanel .outfit')
  assert.match(await page.innerText('.neighborLine'),/파도/)
  await page.waitForTimeout(750)
  await page.screenshot({path:'screen-neighbor-'+width+'.jpg'})
  await page.click('#neighborPanel .letter')
  await page.waitForSelector('#use:has-text("강 · 인사하기")')
  await page.click('#use')
  assert.equal(await page.locator('#neighborPanel .letter').count(),0)
  await page.keyboard.press('Escape')
  await page.click('#residents')
  await page.locator('.neighborList .visit').nth(1).click()
  await page.waitForSelector('#neighborPanel .letter')
  assert.equal(await page.innerText('#neighborName'),'박')
  assert.equal(await page.innerText('#neighborPanel .letter'),'편지 전달')
  await page.waitForTimeout(750)
  await page.screenshot({path:'screen-park-home-'+width+'.jpg'})
  await page.click('#neighborPanel .letter')
  for(const [i,name] of [[2,'민'],[3,'효선']]){
   await page.click('#residents')
   await page.locator('.neighborList .visit').nth(i).click()
   await page.waitForSelector('#neighborPanel .outfit')
   assert.equal(await page.innerText('#neighborName'),name)
   await page.waitForTimeout(750)
   await page.screenshot({path:'screen-home-'+i+'-'+width+'.jpg'})
   await page.keyboard.press('Escape')
  }
  console.log('four homes, outfit change and letter delivery verified',width)
  await page.click('#satchel')
  assert.ok(await page.isDisabled('[data-tool="axe"]'))
  await page.screenshot({path:'screen-carry-bag-'+width+'.jpg'})
  assert.ok(await page.locator('#fishBook .bagBody').evaluate(b=>b.scrollWidth<=b.clientWidth+2))
  await page.click('#fishBook [data-item=pumpkin]')
  assert.match(await page.innerText('.stockHint'),/68마일/)
  await page.click('#quantitySort')
  assert.equal(await page.getAttribute('#quantitySort','aria-pressed'),'true')
  assert.equal(await page.getAttribute('[data-item=pumpkin]','aria-pressed'),'true')
  await page.click('#ownedOnly')
  assert.equal(await page.locator('#fishBook [data-count="0"]').count(),0)
  await page.click('.harborBook summary')
  await page.waitForSelector('.stampPage .stamp')
  assert.equal(await page.locator('.stampPage .stamp').count(),9)
  await page.click('[data-tool="rod"]')
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>0)
  await page.keyboard.up('ArrowDown')
  await page.screenshot({path:'screen-walk-tool-'+width+'.jpg'})
  await page.click('#chatToggle')
  await page.fill('#chatPanel input','같이 눈썰매 타러 갈래?')
  await page.press('#chatPanel input','Enter')
  await page.waitForSelector('.speech.role0:visible')
  await page.screenshot({path:'screen-chat-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  await page.click('#zoom')
  await page.click('#wave')
  await page.screenshot({path:'screen-'+width+'.jpg'})
  console.log('tools',width)
  await page.click('#tools')
  await page.waitForSelector('#studio[open]')
  await page.screenshot({path:'screen-tools-'+width+'.jpg'})
  await page.click('[data-job="tab3"]')
  await page.click('[data-job="bait0"]')
  await page.click('[data-job="axe0"]')
  assert.equal(await page.isDisabled('[data-job="axe0"]'),true)
  await page.click('[data-job="tab0"]')
  await page.click('[data-job="dig0"]')
  await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'))
  await page.keyboard.press('KeyT')
  await page.click('[data-job="tab0"]')
  await page.waitForSelector('[data-job="plant0"]')
  if(width===1280){
   const finish=async selector=>{
    await page.locator(selector).click()
    await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'))
    await page.keyboard.press('KeyT')
    await page.waitForSelector('#studio[open]')
   }
   console.log('planting',width)
   await finish('[data-job="plant0"]')
   await page.click('[data-job="tab3"]')
   await page.click('[data-job="can0"]')
   await page.click('[data-job="tab0"]')
   await finish('[data-job="water0"]')
   for(let n=0;n<4;n++){
    await page.click('[data-job="tab1"]')
    await finish('[data-job^="chop"]')
   }
   await page.click('[data-job="tab2"]')
   await finish('[data-job="build0"]')
   await page.click('[data-job="tab2"]')
   await page.waitForSelector('[data-job="visit0"]')
   await page.keyboard.press('Escape')
   await page.waitForSelector('#use:visible')
   await page.keyboard.press('Space')
   await page.waitForSelector('#game.indoors')
   await page.screenshot({path:'screen-annex.jpg'})
  }
  await page.keyboard.press('Escape')
  console.log('bag',width)
  await page.click('#satchel')
  await page.getByRole('button',{name:/도감 ·/}).click()
  assert.equal(await page.locator('#fishBook article').count(),108)
  await page.screenshot({path:'screen-fish-book-'+width+'.jpg'})
  await page.fill('#fishSearch','102')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),1)
  await page.press('#fishSearch','Escape')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),108)
  await page.selectOption('#fishFilter','home')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),12)
  await page.selectOption('#fishPeriod','rare')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),2)
  await page.keyboard.press('Escape')
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기')
  await page.keyboard.press('KeyF')
  await page.waitForSelector('#hookHint')
  await page.keyboard.press('Escape')
  await page.click('#mapBtn')
  await page.click('[data-id="ice"]')
  assert.equal(await page.getAttribute('[data-id="lava"]','class'),'rival')
  await page.screenshot({path:'screen-map-'+width+'.jpg'})
  await page.click('#fold')
  await page.press('#openAtlas','Enter')
  await page.screenshot({path:'screen-home-'+width+'.jpg'})
  for(const name of ['용암섬','하늘섬','얼음섬','아마존섬','심해섬','사막섬','다람쥐섬']){
    console.log('review',width,name)
    await page.press('#next','Enter')
    assert.equal(await page.innerText('#region'),name)
    if(width===1280) await page.screenshot({path:'screen-'+name+'.jpg'})
    else if(name==='하늘섬'){
     await page.screenshot({path:'screen-sky-mobile.jpg'})
     break
    }
  }
  await page.press('#shuffle','Enter')
  await page.press('#magnify','Enter')
  if(width===390){
   await page.click('#solo')
   await page.waitForFunction(()=>document.querySelector('#route').textContent.includes('구름 사이로'),{},{timeout:110000})
   await page.screenshot({path:'screen-sky-passage.jpg'})
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='본섬 복귀',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'하늘섬')
   assert.equal(await page.isVisible('#switch'),false)
   await page.keyboard.press('KeyQ')
   assert.match(await page.innerText('#switch'),/박꾸익/)
   await page.screenshot({path:'screen-sky-arrival.jpg'})
   await page.press('#openAtlas','Enter')
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='섬 둘러보기',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'꾸익 섬')
   assert.equal(await page.isVisible('#switch'),true)
  }else await page.press('#back','Enter')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close();server.close()}
