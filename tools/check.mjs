import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import game from '../api/game.js'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
process.env.ISLAND_PASS=randomUUID()
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'){
  let body=''
  for await(const part of req)body+=part
  req.body=body
  res.status=n=>{res.statusCode=n;return res}
  return game(req,res)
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
  await host.click('#play')
  await host.click('[data-game=swing]')
  await guest.waitForFunction(()=>document.querySelector('#linkState').textContent.includes('그네'))
  await host.click('#play')
  await host.click('#mapBtn')
  await host.click('#chart [data-id=ice]')
  await host.click('#board')
  await guest.waitForSelector('#together[open]')
  assert.match(await guest.innerText('#together'),/얼음섬/)
  await guest.click('#together button:first-of-type')
  await Promise.all(clients.map(page=>page.waitForFunction(()=>document.querySelector('#place').textContent==='얼음섬',null,{timeout:130000})))
  await clients[0].screenshot({path:'screen-pair.jpg'})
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
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>0)
  await page.keyboard.up('ArrowDown')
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
