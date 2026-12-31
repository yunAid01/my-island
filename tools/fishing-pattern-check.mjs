import {pinMenu} from './pinned-menu.mjs'
import {castFor,landOnPlunge,plainRoll,rareRoll} from './fishing-cast.mjs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
// Disposable single-device guest only. Serve the actual built game, never visit production.
const out='.local-only/fishing-pattern-review';await mkdir(out,{recursive:true})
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
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.locator('#pass').fill('local-fishing-review')
  await page.locator('#login button[type=submit]').click()
  await page.locator('#mode').selectOption('-1')
  await page.locator('#login button[type=submit]').click()
  await page.waitForSelector('#game:visible',{timeout:120000})
  // Catalogue UI must show the 482 canonical species and the 66/13 home filter counts.
  await page.click('#satchel');await page.getByRole('button',{name:/도감 ·/}).click()
  assert.equal(await page.locator('#fishBook article').count(),482)
  await page.fill('#fishSearch','102')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),1)
  await page.fill('#fishSearch','')
  await page.selectOption('#fishFilter','home')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),66)
  await page.selectOption('#fishPeriod','rare')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),13)
  await page.keyboard.press('Escape')
  const stock=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
  const caught=async()=>Number((await stock()).caught??0)
  const idle=()=>page.waitForFunction(()=>!document.querySelector('#game').classList.contains('fishing'))
  const cast=async(roll=rareRoll)=>{await castFor(page,roll);await page.waitForSelector('#game.fishing')}
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기',undefined,{timeout:120000})
  await page.click('#fish');await page.waitForSelector('#baitShop[open]')
  assert.equal(await page.locator('#game.fishing').count(),0)
  await page.click('#baitShop [data-bait="5"]');assert.equal((await stock()).worms,5)
  await page.click('#baitShop [data-close]')
  const hint=()=>page.locator('#hookHint').textContent()
  // A press while the float is still up scares the fish off and costs that bait only.
  await cast();await page.waitForTimeout(900);await page.keyboard.press('Space')
  assert.match(await hint(),/아직이었어/);await idle();assert.equal(await caught(),0);assert.equal((await stock()).worms,4)
  // Nobody presses: the plunge passes and the fish is gone.
  await cast(plainRoll);await page.waitForFunction(()=>/늦었어/.test(document.querySelector('#hookHint').textContent),undefined,{timeout:20000})
  await idle();assert.equal(await caught(),0);assert.equal((await stock()).worms,3)
  // One press on the plunge lands an everyday fish and a rare one alike.
  for(const [i,roll] of [plainRoll,rareRoll].entries()){
   await cast(roll);const button=page.locator('#fish')
   assert.equal(await button.isVisible(),true);const box=await button.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width&&box.y+box.height<=height)
   assert.match(await landOnPlunge(page),/cm/);assert.equal(await caught(),i+1)
   // Further input during the catch animation must not cast or award again.
   await page.keyboard.press('Space');assert.equal(await caught(),i+1);assert.equal((await stock()).worms,2-i)
   await page.screenshot({path:`${out}/caught-${i?'rare':'plain'}-${width}.png`});await idle()
  }
  assert.deepEqual(errors,[])
  console.log('PASS guest fishing: early press, late press, everyday and rare catch',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
