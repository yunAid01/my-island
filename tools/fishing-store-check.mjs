import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
await mkdir('.local-only',{recursive:true})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(url);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:500})))
  await page.fill('#pass','local-shop-review');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.keyboard.press('KeyM');await page.locator('[data-walk="fishingStore"]').click()
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('파도 낚시용품점')&&!document.querySelector('#game').classList.contains('walking'),undefined,{timeout:120000})
  await page.screenshot({path:`.local-only/fishing-store-exterior-${width}.png`})
  await page.click('#use');await page.waitForSelector('#game.fishing-store-open');assert.equal(await page.locator('#baitShop[open]').count(),0)
  assert.equal(await page.locator('#roomLeave').isVisible(),false)
  await page.screenshot({path:`.local-only/fishing-store-interior-${width}.png`})
  await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('모래'),undefined,{timeout:15000})}finally{await page.keyboard.up('ArrowUp')}
  await page.click('#use');await page.waitForSelector('#baitShop[open]');assert.match(await page.locator('#baitShop .title').textContent(),/파도 낚시용품점/)
  await page.click('#baitShop [data-tackle="net-mint"]');assert.ok(await page.locator('#baitShop [data-tackle="net-mint"]').isDisabled())
  const stock=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
  assert.equal(stock.miles,410);assert.equal(stock.fishingKit.net.equipped,'mint')
  await page.click('#baitShop [data-close]');await page.click('#fishingStoreExit');assert.equal(await page.locator('#game.fishing-store-open').count(),0)
  assert.deepEqual(errors,[]);console.log('PASS actual harbour store route, room, clerk, net purchase and exit',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
