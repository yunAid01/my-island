import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {harbor} from '../src/world/harbor/harbor.ts'
import {watercraftSite} from '../src/world/boats/watercraft-site.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},spot(){const p=players[active].root.position;return {x:p.x,y:p.y,z:p.z}}};renderer.setAnimationLoop(frame)`
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true});let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]].filter(([w])=>!process.argv[2]||w===+process.argv[2])){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:3000})))
  await page.fill('#pass','qa-boat');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  const port=harbor('home',0);await page.evaluate(p=>window.review.place(p.x,p.start+1),port)
  await page.keyboard.press('KeyM');await page.locator('[data-walk="boatclub"]').click()
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#use')?.textContent.includes('파도 보트 클럽'),undefined,{timeout:90000})
  const spot=()=>page.evaluate(()=>window.review.spot()),before=await spot()
  assert.ok(Math.hypot(before.x-watercraftSite.x,before.z-watercraftSite.z)<.6)
  await page.waitForTimeout(1500);await page.screenshot({path:`.local-only/watercraft-entry-${width}.png`})
  await page.evaluate(([x,z])=>window.review.place(x,z),[-16,port.start+23.6]);await page.waitForTimeout(2500);await page.screenshot({path:`.local-only/watercraft-dock-${width}.png`})
  await page.evaluate(p=>window.review.place(p.x,p.z),before);await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('파도 보트 클럽'))
  const shore=await spot();await page.click('#use');await page.waitForSelector('#game.shop-open')
  await page.keyboard.down('ArrowLeft');await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('물결'),undefined,{timeout:60000})}finally{await page.keyboard.up('ArrowLeft');await page.keyboard.up('ArrowUp')}
  await page.click('#use');await page.waitForSelector('#watercraftShop[open]');await page.waitForFunction(()=>[...document.querySelectorAll('#watercraftShop img')].every(i=>i.naturalWidth>0));await page.screenshot({path:`.local-only/watercraft-shop-game-${width}.png`})
  for(const type of ['banana','motorboat','yacht'])await page.click('[data-craft="'+type+'"]')
  const home=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'));assert.equal(home.miles,570);assert.equal(home.watercraft.equipped,'yacht')
  await page.click('#watercraftShop [data-launch]');await page.waitForSelector('#watercraftHud:visible')
  await page.keyboard.down('KeyW');try{await page.waitForFunction(()=>/m\/s/.test(document.querySelector('#watercraftHud b').textContent)&&parseFloat(document.querySelector('#watercraftHud b').textContent.match(/([\d.]+) m\/s/)[1])>2,{},{timeout:15000})}finally{await page.keyboard.up('KeyW')}
  await page.screenshot({path:`.local-only/watercraft-game-${width}.png`})
  await page.click('#watercraftHud button');assert.deepEqual(await spot(),shore);assert.deepEqual(errors,[])
  console.log('PASS actual harbor map, purchase, yacht steering and exact shore return',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
