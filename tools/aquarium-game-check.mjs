import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
await mkdir('.local-only',{recursive:true})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const paper=view=>view.evaluate(d=>getComputedStyle(d).backgroundColor)
const url='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.goto(url);await page.fill('#pass','local-aquarium-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#satchel')
  await page.click('#fishBook [data-view=tank]');await page.click('#oceanEnter')
  const view=page.locator('#fishBook.oceanView[open]');await view.waitFor()
  assert.equal(await paper(view),'rgba(0, 0, 0, 0)','the tank shows through the dialog')
  assert.equal(await view.locator('[data-ocean]').count(),4)
  assert.match(await view.locator('[data-ocean=light]').textContent(),/햇살/)
  await page.waitForTimeout(300);await page.screenshot({path:'.local-only/aquarium-game-'+width+'-day.png'})
  await view.locator('[data-ocean=light]').click();await view.locator('[data-ocean=light]').click()
  assert.match(await view.locator('[data-ocean=light]').textContent(),/달빛/)
  await view.locator('[data-ocean=decor]').click();await view.locator('[data-ocean=garden]').click();await view.locator('[data-ocean=place]').click()
  await page.waitForTimeout(300);await page.screenshot({path:'.local-only/aquarium-game-'+width+'-night.png'})
  await view.locator('#oceanExit').click();await page.waitForSelector('#oceanEnter:visible')
  await page.click('#oceanEnter')
  assert.match(await view.locator('[data-ocean=light]').textContent(),/달빛/)
  assert.match(await view.locator('[data-ocean=decor]').textContent(),/진주조개/)
  await view.locator('#oceanExit').click();await page.waitForSelector('#oceanEnter:visible')
  await page.click('#fishBook [data-view=guide]');await page.locator('#fishBook article:not([hidden]) [data-study]').first().click()
  const study=page.locator('#fishBook.fishStudy[open]');await study.waitFor()
  assert.equal(await paper(study),'rgba(0, 0, 0, 0)','the studied fish shows through the dialog')
  await page.waitForTimeout(300);await page.screenshot({path:'.local-only/fish-study-'+width+'.png'})
  assert.deepEqual(errors,[]);console.log('PASS actual game aquarium entry, three lighting choices, decor, saved view design and exit',width)
  await page.close()
 }
}finally{await browser.close();server.close()}
