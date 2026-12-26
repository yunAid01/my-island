import {pinMenu} from './pinned-menu.mjs'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
await mkdir('.local-only',{recursive:true})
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
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:650})))
  await page.locator('#pass').fill('local-fishing-review')
  await page.locator('#login button[type=submit]').click()
  await page.locator('#mode').selectOption('-1')
  await page.locator('#login button[type=submit]').click()
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기',{timeout:120000})
  await page.keyboard.press('KeyF')
  await page.waitForSelector('#baitShop[open]')
  await page.click('#baitShop [data-rod="willow"]')
  assert.ok(await page.locator('#baitShop [data-rod="willow"]').isDisabled())
  await page.click('#baitShop [data-tackle="float-leaf"]')
  assert.ok(await page.locator('#baitShop [data-tackle="float-leaf"]').isDisabled())
  await page.click('#baitShop [data-tackle="reel-bronze"]')
  assert.ok(await page.locator('#baitShop [data-tackle="reel-bronze"]').isDisabled())
  const close=await page.locator('#baitShop [data-close]').boundingBox()
  assert.ok(close&&close.y>=0&&close.y+close.height<=height)
  await page.screenshot({path:`.local-only/fishing-tackle-${width}.png`})
  await page.click('#baitShop [data-tackle="float-basic"]')
  assert.match(await page.locator('#baitShop [data-tackle="float-leaf"]').textContent(),/장착/)
  await page.click('#baitShop [data-tackle="float-leaf"]')
  await page.click('#baitShop [data-special-bait="1"]')
  await page.click('#baitShop [data-select-bait="1"]')
  assert.equal(await page.locator('#baitShop [data-select-bait="1"]').getAttribute('aria-pressed'),'true')
  await page.click('#baitShop [data-close]')
  const stock=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
  const before=await stock()
  await page.click('#fish')
  await page.waitForSelector('#fish.bite',{timeout:15000})
  await page.keyboard.press('Space')
  await page.waitForSelector('.fishing-rhythm:visible')
  assert.ok(Number.parseInt(await page.locator('.rhythm-time').textContent())>=19)
  const rect=await page.locator('.fishing-rhythm').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width)
  await page.screenshot({path:`.local-only/fishing-challenge-${width}.png`})
  // Hit through the same on-screen button until the fight ends; no obsolete
  // eight-hit cap, and only one browser-driver round trip for the whole fight.
  await page.evaluate(async()=>{
   const start=performance.now()
   await new Promise((resolve,reject)=>{
    function frame(){
     if(document.querySelector('.fishing-rhythm').hidden){resolve();return}
     if(performance.now()-start>35000){reject(Error('Fight remained open'));return}
     if(document.querySelector('.rhythm-target.ready'))document.querySelector('.rhythm-hit').click()
     requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
   })
  })
  assert.equal(await page.locator('.fishing-rhythm').isVisible(),false)
  const caught=await page.locator('#hookHint').textContent()
  assert.match(caught,/cm · 보관했어! 판매가 /)
  assert.equal((await stock()).miles,before.miles)
  assert.equal((await stock()).caught,(before.caught??0)+1)
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('fishing'))
  await page.keyboard.press('KeyB')
  await page.waitForSelector('#fishBook[open]')
  await page.getByRole('button',{name:/^물고기 · /}).click()
  await page.locator('.sellBar button').first().click()
  const quote=Number((await page.locator('#sellFish').textContent()).match(/\+([\d,]+)마일/)[1].replaceAll(',',''))
  assert.ok(quote>0);await page.click('#sellFish')
  assert.equal((await stock()).miles,before.miles+quote)
  assert.equal((await stock()).caught,(before.caught??0)+1)
  await page.getByRole('button',{name:/^도감 · /}).click()
  await page.locator('#whaleGuide').click()
  await page.waitForSelector('#whaleCollection[open]')
  assert.equal(await page.locator('#whaleCollection article').count(),9)
  assert.match(await page.locator('#whaleCollection').textContent(),/0\/9종 관찰/)
  const whaleRect=await page.locator('#whaleCollection').boundingBox()
  assert.ok(whaleRect&&whaleRect.x>=0&&whaleRect.x+whaleRect.width<=width&&whaleRect.height<=height)
  await page.screenshot({path:'.local-only/whale-guide-'+width+'.png'})
  await page.getByRole('button',{name:'수첩 덮기'}).click()
  await page.waitForSelector('#whaleCollection',{state:'detached'})
  assert.deepEqual(errors,[])
  console.log('Actual game fishing win and sale',width,height,caught,quote)
  await page.close()
 }
}finally{await browser?.close();server.close()}
