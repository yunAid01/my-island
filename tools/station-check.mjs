import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {boardShip,leavePark,openBoard} from './travel-pass.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
const [html,bundle]=await Promise.all([readFile('dist/index.html','utf8'),readFile('private/game.txt','utf8')])
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]].filter(([w])=>!process.argv[2]||w===Number(process.argv[2]))){
  const page=await browser.newPage({viewport:{width,height}}),errors=[],asked=[]
  page.on('request',r=>asked.push(r.url()))
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#openIsleMap');await page.click('#isleMap [data-walk=station]')
  await page.waitForSelector('#use:has-text("언덕항구 들어가기")',{timeout:150000})
  await page.screenshot({path:'.local-only/station-'+width+'.png'})
  await openBoard(page)
  // Only the original 꾸버랜드; the closed islands are neither offered nor fetched.
  assert.deepEqual(await page.locator('#stationChoice [data-line]').evaluateAll(l=>l.map(b=>b.dataset.line)),['park','lap'])
  await page.waitForTimeout(500);await page.screenshot({path:'.local-only/choice-'+width+'.png'})
  await page.keyboard.press('Escape');await page.waitForSelector('#stationChoice',{state:'hidden'});await page.click('#shopExit')
  const trip=async()=>{
   await page.waitForSelector('#parkTrip[data-stage=out]',{timeout:90000});await page.waitForTimeout(1500);await page.screenshot({path:'.local-only/ride-'+width+'.png'})
   await page.keyboard.down('ArrowLeft');await page.waitForTimeout(3000);await page.keyboard.up('ArrowLeft')
   assert.match(await page.locator('#parkTrip b').textContent(),/갑판 산책 중/);await page.screenshot({path:'.local-only/ride-walk-'+width+'.png'})
   await page.click('#parkTrip [data-trip-skip]');await page.waitForSelector('#funfair[data-mode=ferry]:visible',{timeout:90000})
   await page.waitForSelector('#funfair[data-mode=walk]',{timeout:60000});await page.waitForSelector('#funfair #milesPurse:visible')
   await page.screenshot({path:'.local-only/park-'+width+'.png'})
   await leavePark(page);await page.waitForSelector('#parkTrip[data-stage=home]',{timeout:90000});await page.click('#parkTrip [data-trip-skip]')
   await page.waitForSelector('#parkTrip',{state:'hidden'});await page.waitForSelector('#game>#milesPurse:visible')
   await page.waitForSelector('#use:has-text("언덕항구 들어가기")',{timeout:30000})
  }
  await boardShip(page,'park');await trip()
  // The same trip from the map of the islands.
  await page.evaluate(()=>document.getElementById('mapBtn').click());await page.click('#chart [data-id=park]')
  assert.equal(await page.locator('#board').isVisible(),false);await page.screenshot({path:'.local-only/chart-'+width+'.png'})
  await page.click('#parkTrain');await trip()
  assert.deepEqual(asked.filter(u=>u.includes('/api/islands')),[])
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' map auto-walk, station, 꾸버랜드 and back, twice')
  await page.close()
 }
}finally{await browser?.close();server.close()}