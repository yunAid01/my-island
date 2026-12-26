import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {annexStops,annexCrossings,crossingShut,expansionEntrance} from '../src/world/island-rail/expansion.ts'
import {railPeriod,railTime} from '../src/world/island-rail/service.ts'
import {walkingGround} from '../src/world/journey.ts'
// Local synthetic QA only. Build gate is not waived: assemble the exact HTML
// in memory so the isolated browser can still examine a rejected candidate.
const src=await readFile('src/main.ts','utf8')
let html=await readFile('web/index.html','utf8')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
 const art=await readFile('web/'+file,'utf8');html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
html=html.replace('/*island-loader.js*/',await readFile('web/island-loader.js','utf8'))
const hook=`window.railQA={time:0,place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},spot(){const p=players[active].root.position;return {x:p.x,y:p.y,z:p.z}},busy(){return railway.busy()}};renderer.setAnimationLoop(frame)`
const contents=src.replace('renderer.setAnimationLoop(frame)',hook).replace('const sharedSeconds=islandSeconds(t,live?wallTime:undefined)','const sharedSeconds=window.railQA?.time??islandSeconds(t,live?wallTime:undefined)')
assert.notEqual(contents,src)
const {outputFiles}=await build({stdin:{contents,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
const times=Array.from({length:Math.ceil(railPeriod*10)},(_,i)=>i/10)
const walkTime=times.find(t=>!crossingShut(annexCrossings[0].distance,railTime(t).distance))
const from=annexStops.find(s=>s.id==='sunset'),fromTime=times.find(t=>railTime(t).stop?.id===from.id)+.2
const to=railTime(fromTime).next,toTime=times.find(t=>railTime(t).stop?.id===to.id)+.2
const movingTime=times.find(t=>!railTime(t).stop&&railTime(t).next.id===to.id)+1.2
assert.ok(Number.isFinite(walkTime)&&Number.isFinite(fromTime)&&Number.isFinite(toTime)&&Number.isFinite(movingTime))
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 for(const [width,height] of [[1280,720],[390,844]].filter(([w])=>!process.argv[2]||w===+process.argv[2])){
  const mobile=width===390,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile}),errors=[]
  const click=sel=>mobile?page.locator(sel).tap():page.locator(sel).click()
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.evaluate(()=>{localStorage.setItem('kkuik.graphics-quality.v1','low');localStorage.setItem('kkuik.menu.pinned','1')})
  await page.fill('#pass','qa-rail');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  // Only the initial shore approach is positioned by fixture. All subsequent
  // walking is the real map path, and all ride motion uses the actual train.
  await page.evaluate(({start,time})=>{window.railQA.time=time;window.railQA.place(start.x,start.z)},{start:expansionEntrance,time:walkTime})
  await page.keyboard.press('KeyM');await click('[data-walk="railway"]')
  await page.waitForFunction(({x,z})=>{const p=window.railQA.spot();return Math.hypot(p.x-x,p.z-z)<1.5&&!document.querySelector('#game').classList.contains('walking')},from.goal,{timeout:150000})
  const start=await page.evaluate(()=>window.railQA.spot())
  assert.ok(walkingGround('home',0,start.x,start.z)!==null)
  console.log('PASS old shore bridge and sunset station',width,start)
  await page.evaluate(t=>window.railQA.time=t,fromTime)
  await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('기차 타기'))
  // Desktop keeps a pinned drawer; mobile has an open but unpinned drawer.
  // Both must be restored exactly, with no localStorage preference mutation.
  if(mobile)await click('#pinTray')
  await page.waitForSelector('#hudTray:visible')
  const pinBefore=await page.evaluate(()=>localStorage.getItem('kkuik.menu.pinned'))
  await page.screenshot({path:`.local-only/rail-board-${width}.png`})
  await click('#use');await page.waitForFunction(()=>window.railQA.busy())
  await page.waitForSelector('#hudTray',{state:'hidden'});await page.waitForSelector('#hudMore',{state:'hidden'})
  assert.equal(await page.evaluate(()=>localStorage.getItem('kkuik.menu.pinned')),pinBefore)
  const boarded=await page.evaluate(()=>window.railQA.spot())
  assert.ok(boarded.y>.9)
  await page.evaluate(t=>window.railQA.time=t,movingTime)
  await page.waitForFunction(({x,z})=>{const p=window.railQA.spot();return Math.hypot(p.x-x,p.z-z)>2&&window.railQA.busy()},boarded)
  await page.screenshot({path:`.local-only/rail-ride-${width}.png`})
  await page.evaluate(t=>window.railQA.time=t,toTime)
  await page.waitForFunction(()=>!window.railQA.busy())
  await page.waitForSelector('#hudTray:visible');await page.waitForSelector('#hudMore:visible')
  assert.equal(await page.evaluate(()=>localStorage.getItem('kkuik.menu.pinned')),pinBefore)
  const arrived=await page.evaluate(()=>window.railQA.spot())
  assert.ok(Math.hypot(arrived.x-to.goal.x,arrived.z-to.goal.z)<.25)
  assert.ok(walkingGround('home',0,arrived.x,arrived.z)!==null)
  assert.deepEqual(errors,[])
  console.log('PASS actual train boarding, motion, safe platform return',width,arrived)
  await page.close()
 }
}finally{await browser?.close();server.close()}
