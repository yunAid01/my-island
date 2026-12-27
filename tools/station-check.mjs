import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {payFare,pickLine} from './travel-pass.mjs'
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
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#openIsleMap');await page.click('#isleMap [data-walk=station]')
  await page.waitForSelector('#use:has-text("꾸익역 열차 타기")',{timeout:150000})
  await page.screenshot({path:'.local-only/station-'+width+'.png'})
  await page.click('#use');await page.waitForSelector('#stationChoice[open]')
  assert.deepEqual(await page.locator('#stationChoice [data-line] b').allTextContents(),['단국섬','꾸버랜드','미래도시'])
  assert(await page.locator('#stationChoice [data-line=dankook]').isDisabled())
  await page.waitForTimeout(500);await page.screenshot({path:'.local-only/choice-'+width+'.png'})
  await page.keyboard.press('Escape');await page.waitForSelector('#stationChoice',{state:'hidden'})
  await page.click('#use');await pickLine(page,'city');await page.screenshot({path:'.local-only/fare-'+width+'.png'});await payFare(page)
  await page.waitForSelector('#futureCity output:has-text("미래도시행 열차")')
  await page.screenshot({path:'.local-only/train-'+width+'.png'})
  await page.waitForSelector('#futureCity output:has-text("미래도시 · 중앙역")',{timeout:90000})
  await page.screenshot({path:'.local-only/city-'+width+'.png'})
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(600);await page.keyboard.up('ArrowUp')
  await page.click('[data-city-return]');await payFare(page)
  await page.waitForSelector('#futureCity',{state:'hidden',timeout:90000})
  await page.waitForSelector('#use:has-text("꾸익역 열차 타기")',{timeout:30000})
  await page.click('#use');await pickLine(page,'park');await page.waitForSelector('#funfair:visible',{timeout:90000});await page.screenshot({path:'.local-only/park-'+width+'.png'})
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' map auto-walk, station, departure, city, movement, return, park')
  await page.close()
 }
}finally{await browser?.close();server.close()}