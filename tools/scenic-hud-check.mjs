import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{if(req.url==='/api/game'){const pick=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',pick?'application/json':'text/plain');res.end(pick?JSON.stringify({group:'owners'}):bundle)}else{res.setHeader('Content-Type','text/html');res.end(html)}})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{for(const [width,height] of [[1280,720],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','scenic-local');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
 assert.equal(await page.locator('#hudTray').isVisible(),false)
 await page.click('#hudMore')
 assert.equal(await page.locator('#hudTray [aria-pressed]:visible:not(#scenicHud)').count(),0)
 await page.click('#graphicsQuality')
 for(const id of ['menuSound','menuMusic','pinTray','hammerSetting','qualityMode']){
  const control=page.locator('#graphicsPanel #'+id)
  assert.ok(await control.isVisible(),id)
  assert.ok((await control.boundingBox()).height>=44,id)
 }
 await page.click('#pinTray')
 await page.keyboard.press('Escape')
 assert.ok(await page.locator('#hudTray').isVisible())
 assert.equal(await page.locator('#pinTray').getAttribute('aria-pressed'),'true')
 await page.waitForTimeout(400) // the drawer's opening motion
 const toggle=page.locator('#scenicHud'),count=()=>page.locator('#game button:visible:not(.bite)').count(),initial=await count()
 assert.equal(await toggle.getAttribute('aria-pressed'),'false');const b=await toggle.boundingBox();assert.ok(b&&b.height>=44&&b.width>=44)
 await page.screenshot({path:`.local-only/scenic-before-${width}.png`})
 if(width===390)await toggle.tap();else await toggle.click()
 assert.equal(await toggle.getAttribute('aria-pressed'),'true');await page.waitForTimeout(400)
 // The drawer folds away and leaves only the button that brings it back.
 assert.deepEqual(await page.locator('#hudTray>:visible').evaluateAll(list=>list.map(el=>el.id)),['scenicHud'])
 assert.ok(await count()<initial-5)
 assert.equal(await page.evaluate(()=>localStorage.getItem('kkuik.menu.pinned')),'1')
 await page.screenshot({path:`.local-only/scenic-after-${width}.png`})
 for(const id of ['pad','satchel','chatToggle','toolCycle']){const el=page.locator('#'+id);if(await el.count())assert.ok(await el.isVisible(),id)}
 await page.click('#satchel');await page.waitForSelector('#fishBook[open]');await page.keyboard.press('Escape');await page.waitForSelector('#fishBook',{state:'hidden'});assert.equal(await toggle.getAttribute('aria-pressed'),'true')
 if(width===390)await toggle.tap();else await toggle.click()
 await page.waitForTimeout(400);assert.equal(await toggle.getAttribute('aria-pressed'),'false');assert.equal(await count(),initial)
 assert.equal(await page.locator('#pinTray').getAttribute('aria-pressed'),'true')
 await page.click('#openAtlas');await page.waitForSelector('#atlas:visible');await page.click('#back');assert.deepEqual(errors,[])
 console.log('PASS actual guest scenic toggle, bag, restore and atlas',width,height,initial);await page.close()
}}finally{await browser.close();server.close()}
