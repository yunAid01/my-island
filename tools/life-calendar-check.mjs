import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {islandCalendar} from '../src/world/quests/life-calendar.js'
const dir='.local-only/life-calendar-review'
await mkdir(dir,{recursive:true})
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choice=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choice?'application/json':'text/plain')
  res.end(choice?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const first=Date.parse('2026-12-25T19:00:00+09:00')
const when=[0,1,2].map(i=>first+i*86400000).find(t=>islandCalendar(t).meteor)
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(when)
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.goto(url)
  await page.fill('#pass','local-calendar-only')
  await page.click('#login button[type=submit]')
  await page.selectOption('#mode','-1')
  await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#openIsleMap')
  await page.click('#isleCalendar')
  const panel=page.locator('#lifeCalendar')
  assert.equal(await panel.isVisible(),true)
  assert.match(await panel.locator('.monthly-note h3').textContent(),/12월/)
  assert.ok(await panel.locator('.monthly-note p').textContent())
  assert.equal(await panel.locator('.wish').isEnabled(),true)
  await panel.locator('.wish').click()
  assert.equal(await panel.locator('.wish').isDisabled(),true)
  assert.match(await panel.locator('.status').innerText(),/소원을 빌었어요/)
  await page.screenshot({path:dir+'/'+width+'-wish.png'})
  await panel.locator('.attendance-stamp').click()
  assert.equal(await panel.locator('.attendance-stamp').isDisabled(),true)
  assert.match(await panel.locator('.attendance-count').textContent(),/1일/)
  await page.clock.setFixedTime(when+10*3600000)
  await page.waitForFunction(()=>document.querySelector('#lifeCalendar .wish').textContent==='별빛 조각 받기')
  await panel.locator('.wish').click()
  assert.match(await panel.locator('.stash').innerText(),/1개/)
  assert.equal(await panel.locator('.wish').isDisabled(),true)
  await page.screenshot({path:dir+'/'+width+'-claim.png'})
  await panel.locator('.attendance-stamp').click()
  assert.match(await panel.locator('.attendance-count').textContent(),/2일/)
  if(width===1280){
   for(let i=2;i<7;i++){
    await page.clock.setFixedTime(when+i*3*86400000)
    await page.waitForFunction(()=>!document.querySelector('#lifeCalendar .attendance-stamp').disabled)
    await panel.locator('.attendance-stamp').click()
   }
   const gift=panel.locator('.attendance-gift').first()
   await gift.getByRole('button',{name:'받기'}).click()
   assert.equal(await gift.getByRole('button',{name:'간직했어요'}).isDisabled(),true)
   await gift.scrollIntoViewIfNeeded()
   await page.screenshot({path:dir+'/'+width+'-attendance.png'})
  }
  const rect=await panel.boundingBox()
  assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=height)
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
  assert.equal(saved.starlight.shards,1);assert.equal(saved.attendance.count,width===1280?7:2);assert.equal(saved.attendance.claims,width===1280?1:0)
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('PASS: actual game admission, map → calendar, wish, next-day reward, attendance and keepsakes, guest save, PC/mobile')
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
