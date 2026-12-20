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
let gardenRevision=0
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,opts)=>{
 if(String(url).endsWith('/rest/v1/rpc/island_garden_v1')){
  const {command}=JSON.parse(opts.body)
  const now=Date.now()
  let changed=false
  if(command.op==='seed'&&!gardenRevision){field.plots=command.plots;changed=true}
  if(command.index!==undefined&&JSON.stringify(field.plots[command.index])===JSON.stringify(command.expected)){
   changed=perform(field,{type:command.op,i:command.index,crop:command.crop},now)
  }
  if(changed)gardenRevision++
  return Response.json({revision:gardenRevision,now,plots:gardenRevision?field.plots:null,changed})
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
 const clients=await Promise.all([0,1].map(async role=>{
  const page=await browser.newPage({viewport:{width:480,height:680}})
  await page.goto('http://127.0.0.1:4173/')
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
  await host.click('[data-tool="net"]')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.equal(saves.get(0)?.state.tool,'net')
  await host.click('#play')
  await host.click('[data-game=swing]')
  await guest.waitForFunction(()=>document.querySelector('#linkState').textContent.includes('그네'))
  await host.click('#play')
  await host.click('#tools')
  await host.click('[data-job="tab0"]')
  await host.click('[data-job="dig0"]')
  await host.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:90000})
  await host.click('#tools')
  await host.click('[data-job="tab0"]')
  await host.click('[data-job="plant0"]')
  await host.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:60000})
  await guest.click('#tools')
  await guest.click('[data-job="tab0"]')
  await guest.waitForSelector('#studio article:has-text("당근 씨앗")')
  await guest.screenshot({path:'screen-shared-garden.jpg'})
  await guest.keyboard.press('Escape')
  console.log('guest sees the host carrot plot')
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
   await phone.click('#satchel')
   assert.equal(await phone.getAttribute('[data-tool="net"]','aria-pressed'),'true')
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
  await page.waitForSelector('#use:has-text("인사하기")')
  await page.click('#use')
  await page.waitForSelector('#neighborPanel .outfit')
  await page.click('#neighborPanel .outfit')
  assert.match(await page.innerText('.neighborLine'),/파도/)
  await page.screenshot({path:'screen-neighbor-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#residents')
  assert.equal(await page.locator('.neighborList li').count(),5)
  await page.keyboard.press('Escape')
  await page.click('#satchel')
  assert.ok(await page.isDisabled('[data-tool="axe"]'))
  await page.screenshot({path:'screen-carry-bag-'+width+'.jpg'})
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
