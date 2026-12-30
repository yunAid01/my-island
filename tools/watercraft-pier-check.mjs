import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {harbor} from '../src/world/harbor/harbor.ts'
import {clubBerths,clubDock,clubGateApproach,watercraftSite} from '../src/world/boats/watercraft-site.ts'
import {walkingGround} from '../src/world/travel/journey.ts'

// Fixture starts on public pier; every subsequent move uses actual game input.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.pierQA={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},spot(){const p=players[active].root.position;return {x:p.x,y:p.y,z:p.z}},input(){return movement.axes()},mounted(){return rides.current()}};renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]].filter(([w])=>!process.argv[2]||w===+process.argv[2])){
  const mobile=width===390,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile}),errors=[]
  const click=selector=>mobile?page.locator(selector).tap():page.locator(selector).click()
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.evaluate(()=>{localStorage.setItem('kkuik.graphics-quality.v1','low');localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:3000,watercraft:{owned:['banana','motorboat','yacht'],equipped:'yacht'}}))})
  await page.fill('#pass','qa-boat');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  const port=harbor('home',0)
  await page.evaluate(p=>window.pierQA.place(p.x,p.start+1),port)
  const spot=()=>page.evaluate(()=>window.pierQA.spot())
  const beforeMount=await spot()
  await page.keyboard.press('KeyV');await page.waitForSelector('#dismountRide:visible')
  assert.equal(await page.evaluate(()=>window.pierQA.mounted()),'bike')
  await click('#dismountRide');await page.waitForSelector('#dismountRide',{state:'hidden'})
  assert.equal(await page.evaluate(()=>window.pierQA.mounted()),undefined)
  assert.deepEqual(await spot(),beforeMount)
  console.log('PASS mounted dismount',width)
  // Follow the real map route from the pier to the club, then traverse the
  // new gangway by keyboard or real touch control. No position injection.
  await page.keyboard.press('KeyM');await page.locator('[data-walk="boatclub"]').click()
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&!document.querySelector('#use').hidden,undefined,{timeout:120000})
  const lookout=await spot()
  assert.ok(Math.hypot(lookout.x-watercraftSite.x,lookout.z-watercraftSite.z)<.7,JSON.stringify(lookout))
  const cdp=mobile?await page.context().newCDPSession(page):null
  if(cdp)await page.evaluate(()=>document.getElementById('pad').addEventListener('pointerdown',e=>window.pierQA.pointerType=e.pointerType))
  const move=async(key,axis,goal,sign)=>{
   const [dx,dz]=key==='ArrowDown'?[0,1]:key==='ArrowLeft'?[-1,0]:key==='ArrowRight'?[1,0]:[0,-1]
   if(cdp&&axis==='x'){
    const b=await page.locator('#pad').boundingBox(),point={x:b.x+b.width*(.5+dx*.41),y:b.y+b.height*.5,id:0}
    for(let i=0;i<24;i++){
     const p=await spot()
     if(p.x*sign>=goal*sign)break
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
     await new Promise(r=>setTimeout(r,180))
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    const p=await spot()
    assert.ok(p.x*sign>=goal*sign&&walkingGround('home',0,p.x,p.z)!==null,JSON.stringify(p))
    assert.equal(await page.evaluate(()=>window.pierQA.pointerType),'touch')
    return p
   }
   if(cdp){
    const b=await page.locator('#pad').boundingBox()
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*(.5+dx*.41),y:b.y+b.height*(.5+dz*.41),id:0}]})
   }else await page.keyboard.down(key)
   try{
    await page.waitForFunction(({axis,sign})=>window.pierQA.input()[axis]*sign>.9,{axis,sign})
    if(cdp)assert.equal(await page.evaluate(()=>window.pierQA.pointerType),'touch')
    await page.waitForFunction(({axis,goal,sign})=>window.pierQA.spot()[axis]*sign>=goal*sign,{axis,goal,sign},{timeout:90000})
   }finally{
    if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.keyboard.up(key)
   }
   const p=await spot()
   assert.ok(walkingGround('home',0,p.x,p.z)!==null,JSON.stringify(p))
   return p
  }
  await move('ArrowRight','x',clubGateApproach.x-.35,1)
  const elbow=await move('ArrowDown','z',clubDock.z-(mobile?.52:.15),1)
  assert.ok(Math.abs(elbow.z-clubDock.z)<.66,JSON.stringify(elbow))
  console.log('PASS visible ramp approach',width,elbow)
  const berths=mobile?['yacht']:['raft','motorboat','yacht','banana']
  for(const id of berths){
   const direction=clubBerths[id].x>(await spot()).x?1:-1
   const p=await move(direction>0?'ArrowRight':'ArrowLeft','x',clubBerths[id].x-direction*.40,direction)
   assert.ok(Math.abs(p.x-clubBerths[id].x)<1.65,JSON.stringify(p))
   await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('\ubcf4\ud2b8 \ud0c0\uae30'))
   console.log('PASS berth access',width,id,p)
  }
  if(!mobile){
   const p=await move('ArrowRight','x',clubBerths.yacht.x-.65,1)
   assert.ok(Math.abs(p.x-clubBerths.yacht.x)<1.65,JSON.stringify(p))
  }
  const shore=await spot()
  await page.screenshot({path:`.local-only/pier-yacht-access-${width}.png`})
  await click('#use');await page.waitForSelector('#watercraftShop[open]')
  await click('#watercraftShop [data-launch]');await page.waitForSelector('#watercraftHud:visible')
  await page.waitForFunction(()=>document.querySelector('#watercraftHud b').textContent.includes('\uc694\ud2b8'))
  await page.screenshot({path:`.local-only/pier-yacht-onboard-${width}.png`})
  await click('#watercraftHud button');await page.waitForSelector('#watercraftHud',{state:'hidden'})
  assert.deepEqual(await spot(),shore)
  assert.deepEqual(errors,[])
  console.log('PASS yacht direct boarding and exact dry return',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
