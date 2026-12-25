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
 browser=pinMenu(await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:250})))
  await page.locator('#pass').fill('local-fishing-review')
  await page.locator('#login button[type=submit]').click()
  await page.locator('#mode').selectOption('-1')
  await page.locator('#login button[type=submit]').click()
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기',{timeout:120000})
  await page.keyboard.press('KeyF')
  await page.waitForSelector('#baitShop[open]')
  await page.click('#baitShop [data-rod="river"]')
  assert.ok(await page.locator('#baitShop [data-rod="river"]').isDisabled())
  await page.click('#baitShop [data-special-bait="1"]')
  await page.click('#baitShop [data-select-bait="1"]')
  assert.equal(await page.locator('#baitShop [data-select-bait="1"]').getAttribute('aria-pressed'),'true')
  await page.click('#baitShop [data-close]')
  await page.click('#fish')
  await page.waitForSelector('#fish.bite',{timeout:15000})
  await page.keyboard.press('Space')
  await page.waitForSelector('.fishing-rhythm:visible')
  const rect=await page.locator('.fishing-rhythm').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width)
  await page.screenshot({path:`.local-only/fishing-challenge-${width}.png`})
  for(let i=0;i<8;i++){
   if(!(await page.locator('.fishing-rhythm').isVisible()))break
   await page.evaluate(async()=>{
    const start=performance.now()
    await new Promise((resolve,reject)=>{
     function frame(){
      if(document.querySelector('.rhythm-target.ready')){document.querySelector('.rhythm-hit').click();resolve();return}
      if(performance.now()-start>10000){reject(Error('No ready target'));return}
      requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
    })
   })
  }
  assert.equal(await page.locator('.fishing-rhythm').isVisible(),false)
  assert.match(await page.locator('#hookHint').textContent(),/cm/)
  assert.deepEqual(errors,[])
  console.log('Actual game fishing win',width,height,await page.locator('#hookHint').textContent())
  await page.close()
 }
}finally{await browser?.close();server.close()}
