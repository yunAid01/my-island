// Listens to the real game: the island tune plays, spending rings the bells,
// both switches work and are remembered, and the menu row fits on each screen.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import {pinMenu} from './pinned-menu.mjs'
process.env.ISLAND_PASS=randomUUID()
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'){let body='';for await(const part of req)body+=part;req.body=body;res.status=n=>{res.statusCode=n;return res};return game(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only/sound',{recursive:true})
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
// Every tone the page asks for, with the engine that plays it.
const listen=()=>{
 const heard=window.heard=[],make=AudioContext.prototype.createOscillator
 AudioContext.prototype.createOscillator=function(){
  const wire=make.call(this),start=wire.start.bind(wire)
  wire.start=at=>{heard.push({pitch:Math.round(wire.frequency.value),ctx:this});start(at)}
  return wire
 }
}
async function visit([width,height]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(listen)
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]')
 await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible')
 // The music engine is the one that is still sounding low notes.
 const music=()=>page.evaluate(()=>{const own=window.heard.filter(h=>h.pitch<200).at(-1)?.ctx;return own&&{state:own.state,notes:window.heard.filter(h=>h.ctx===own).length}})
 await page.waitForFunction(()=>window.heard.filter(h=>h.pitch<200).length>5&&window.heard.at(-1).ctx.state==='running')
 await page.click('#graphicsQuality')
 for(const id of ['menuSound','menuMusic','pinTray']){
  const fits=await page.locator('#'+id).evaluate(b=>({text:b.textContent,over:b.scrollWidth-b.clientWidth,box:b.getBoundingClientRect().toJSON()}))
  assert.ok(fits.over<=0,width+' '+fits.text+' is cut off by '+fits.over)
  assert.ok(fits.box.left>=0&&fits.box.right<=width,width+' '+fits.text+' leaves the screen')
 }
 await page.screenshot({path:'.local-only/sound/menu-'+width+'.png'})
 await page.keyboard.press('Escape')
 if(width===1280){
  const bells=()=>page.evaluate(()=>window.heard.filter(h=>h.pitch===1976).length)
  assert.equal(await bells(),0)
  await page.click('#tools');await page.click('[data-job="tab3"]');await page.click('[data-job="bait0"]')
  await page.waitForFunction(()=>window.heard.some(h=>h.pitch===1976))
  await page.waitForTimeout(500);assert.equal(await bells(),1,'one purchase rings once')
  await page.keyboard.press('Escape')
  await page.click('#graphicsQuality');await page.click('#menuMusic')
  assert.equal(await page.getAttribute('#menuMusic','aria-pressed'),'false')
  await page.waitForFunction(()=>window.heard.filter(h=>h.pitch<200).at(-1).ctx.state==='suspended')
  const before=(await music()).notes
  await page.waitForTimeout(1500);assert.equal((await music()).notes,before,'silence really is silence')
  assert.equal(await page.evaluate(()=>localStorage.getItem('kkuik.music')),'0')
  await page.click('#menuMusic')
  await page.waitForFunction(n=>{const low=window.heard.filter(h=>h.pitch<200).at(-1).ctx;return low.state==='running'&&window.heard.filter(h=>h.ctx===low).length>n},before)
 }
 assert.deepEqual(errors,[]);await page.close();console.log(width+'x'+height,'ok')
}
try{for(const size of [[1280,800],[390,844],[844,390],[430,390]])await visit(size)}
finally{await browser.close();server.close()}
