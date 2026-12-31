// The orders above the F button, in the built game: layout on a PC and a phone,
// every order pressed once, and captures to look at. Run `npm run build` first.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {planPlay,span} from '../src/world/pet-commands/idle-plan.ts'
// The next stretch of the island clock in which role 0's Boksul fetches the blanket.
const pets=['boksul','tiger','curl','dragon'].map((kind,place)=>({kind,place}))
const nap=now=>{for(let b=Math.ceil(now/1000/span)+1;;b++)if([...planPlay(0,b,pets,{x:0,z:0},[],()=>0).values()].some(p=>p.what==='blanket'))return b*span*1000}
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const pick=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',pick?'application/json':'text/plain');res.end(pick?JSON.stringify({group:'owners'}):bundle)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const wanted=process.argv[2]?.split(',')
try{for(const [width,height] of (process.env.VIEW?[process.env.VIEW.split("x").map(Number)]:[[1280,800],[390,844]])){
 const phone=width===390,page=await browser.newPage({viewport:{width,height},hasTouch:phone}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.addInitScript(()=>{const real=Date.now;let ahead=0;Date.now=()=>real()+ahead;window.skipTo=ms=>{ahead=ms-real()}})
 await page.goto(base);await page.fill('#pass','pets-local');await page.click('#login button[type=submit]')
 await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:150000})
 await page.waitForSelector('#petOrders:not([hidden])',{timeout:60000})
 const title=page.locator('#petOrders .toys'),list=page.locator('#petOrders .orders')
 assert.equal(await list.isVisible(),!phone,'open on a PC, folded on a phone')
 await page.screenshot({path:`.local-only/pet-orders-${width}-start.png`})
 if(phone)await page.locator('#petOrders .title').tap()
 assert.ok(await list.isVisible())
 for(const part of [list,title])for(const id of ['use','quick','toyHammer','pad','satchel']){
  const other=page.locator('#'+id)
  if(!await other.isVisible())continue
  const b=await other.boundingBox(),box=await part.boundingBox()
  assert.ok(box.x>=0&&box.x+box.width<=width)
  assert.ok(b.x+b.width<=box.x||box.x+box.width<=b.x||b.y>=box.y+box.height||b.y+b.height<=box.y,'covers '+id)
 }
 for(const b of await page.locator('#petOrders button').all())assert.ok((await b.boundingBox()).height>=(phone?44:40))
 for(const [id,wait] of [['attention',3500],['sit',2500],['hello',900],['hello',1900],['spin',1100],['jump',700],['roll',900],['dance',2500],['play',3500],['play',5000],['ball',1300],['ball',4500],['disc',1500],['disc',3000],['come',2500]]){
  if(wanted&&!wanted.includes(id)||phone&&!['attention','play','disc'].includes(id))continue
  await page.locator(`[data-order=${id}]`).click();await page.waitForTimeout(wait)
  await page.screenshot({path:`.local-only/pet-orders-${width}-${id}-${wait}.png`})
  await page.locator('[data-order=come]').click();await page.waitForTimeout(1800)
 }
 if(!wanted||wanted.includes('bite')){
  // The other player stands close by, so the button is there; it goes while the snow flies.
  for(const trick of [1,2]){
   const bite=page.locator('#petOrders .bite');await bite.waitFor({timeout:30000});await bite.click();await page.waitForTimeout(500)
   assert.equal(await bite.isVisible(),false,'one snow fight at a time')
   for(const wait of [2300,1300,900]){await page.waitForTimeout(wait);await page.screenshot({path:`.local-only/pet-bite-${width}-${trick}-${wait}.png`})}
  }
  await page.locator('#petOrders .bite').waitFor({timeout:60000})
 }
 if(!wanted||wanted.includes('idle')){
  // Stand still, let the pets amuse themselves, then walk off: they come along.
  await page.waitForTimeout(wanted?.length===1?1000:20000)
  const from=nap(await page.evaluate(()=>Date.now()))
  await page.evaluate(ms=>window.skipTo(ms),from-1000)
  for(const at of [4500,8500,12000]){
   await page.waitForFunction(ms=>Date.now()>=ms,from+at,{timeout:60000})
   await page.screenshot({path:`.local-only/pet-idle-${width}-${at}.png`})
  }
  if(!phone){await page.keyboard.down('ArrowRight');await page.waitForTimeout(2500);await page.keyboard.up('ArrowRight');await page.screenshot({path:`.local-only/pet-idle-${width}-walk.png`})}
 }
 assert.deepEqual(errors,[])
 console.log('PASS pet orders',width,height);await page.close()
}}finally{await browser.close();server.close()}
