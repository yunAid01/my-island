import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {payFare} from '../../travel-pass.mjs'
import {pinMenu} from '../../pinned-menu.mjs'
import {buildIsland,packIsland} from '../../island-pack.mjs'
if(process.env.VERCEL||process.env.VERCEL_ENV)throw Error('Campus fixture is local only')
// Explicit loopback fixture: default release build remains under its usual
// budget; prototype bytes are only served by this temporary test server.
const html=await readFile('dist/index.html','utf8')
const old=process.env.ISLAND_CAMPUS_LOCAL_PILOT
process.env.ISLAND_CAMPUS_LOCAL_PILOT='1'
let bundle
try{bundle=packIsland(await buildIsland())}finally{if(old===undefined)delete process.env.ISLAND_CAMPUS_LOCAL_PILOT;else process.env.ISLAND_CAMPUS_LOCAL_PILOT=old}
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}))
 for(const [width,height] of process.env.CAMPUS_PC_ONLY?[[1280,720]]:process.env.CAMPUS_PHONE_ONLY?[[390,844]]:[[1280,720],[390,844]]){
  const phone=width===390,page=await browser.newPage({viewport:{width,height},hasTouch:phone}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:333})))
  await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#openIsleMap');await page.click('#isleMap [data-walk=station]')
  const station=()=>page.waitForSelector('#use:has-text("미래도시행 열차 타기")',{timeout:150000})
  await station()
  const miles=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')).miles)
  const snap=async n=>page.screenshot({path:'.local-only/campus-station-'+width+'-'+n+'.png'})
  const before=await miles();await page.click('#use')
  const campus=page.locator('[data-station-campus]');assert.equal(await campus.isEnabled(),true);assert.match(await campus.textContent(),/무료 체험/)
  await snap('picker');await campus.click();await page.waitForSelector('#campusVisit:visible',{timeout:60000});await page.waitForTimeout(1000)
  assert.equal(await page.locator('#futureCity:visible').count(),0);assert.equal(await miles(),before)
  if(phone){
   const r=await page.locator('#campusVisit .pad').boundingBox(),cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+12}]})
   await page.waitForTimeout(800);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{await page.keyboard.down('KeyW');await page.waitForTimeout(800);await page.keyboard.up('KeyW')}
  await snap('campus');await page.click('[data-campus-return]');await page.waitForSelector('#campusVisit',{state:'hidden'});await station()
  assert.equal(await miles(),before);assert.equal(await page.locator('#fareTalk[open]').count(),0)
  // Original future city is still independently selectable and charges both fares.
  await page.click('#use');await page.click('[data-station-city]');await page.waitForSelector('#fareTalk[open]')
  await payFare(page);await page.locator('[data-city-skip]').click();await page.waitForSelector('.city-play-tools:visible',{timeout:90000})
  assert.equal(await miles(),before-50);assert.equal(await page.locator('#campusVisit:visible').count(),0)
  await snap('city');await page.click('[data-city-return]');await payFare(page);await page.locator('[data-city-skip]').click()
  await page.waitForSelector('#futureCity',{state:'hidden',timeout:90000});await station();assert.equal(await miles(),before-100)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'campus selection+walk+return unchanged miles, separate city outbound & return fare retained')
  await page.close()
 }
}finally{await browser?.close();server.close()}
