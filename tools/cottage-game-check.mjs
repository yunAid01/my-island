
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pinMenu} from './pinned-menu.mjs'
await mkdir('.local-only',{recursive:true})
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const c=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',c?'application/json':'text/plain');res.end(c?JSON.stringify({group:'owners'}):bundle)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']}))
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.goto(url);await page.fill('#pass','cottage-local-review');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#residents');await page.locator('.neighborList [data-neighbor="hyoseon"] .visit').click();await page.waitForSelector('.houseVisit:visible',{timeout:120000});await page.click('.houseVisit')
  await page.waitForSelector('#cottageTitle:visible',{timeout:120000})
  assert.match(await page.locator('#cottageTitle').textContent(),/효선/)
  const box=await page.locator('#neighborPanel').boundingBox();assert.ok(box&&box.x>=0&&box.y>=0&&box.width<=width&&box.height<=height)
  await page.waitForSelector('[data-spot=hobby]:visible')
  await page.screenshot({path:'.local-only/cottage-detail-'+width+'.png'})
  await page.click('[data-spot=hobby]');await page.waitForSelector('#cottageActivity');await page.keyboard.press('Escape');await page.waitForSelector('#cottageActivity',{state:'detached'})
  await page.click('.leaveHouse');await page.waitForSelector('#neighborPanel',{state:'hidden'})
  assert.deepEqual(errors,[]);console.log('PASS real cottage visit/hobby/exit',width,height);await page.close()
 }
}finally{await browser.close();server.close()}
