import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {harbor} from '../src/world/harbor/harbor.ts'
import {waterparkGoal,waterparkLadder,waterparkSlideEnd,waterparkDeck as deck} from '../src/world/waterpark/waterpark.ts'

// Isolated review: actual game source, normal map/keyboard/touch controls. The
// fixture only stages the initial character at the existing harbor entrance;
// it never changes any real user's profile or bypasses the waterpark movement.
const main=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
assert.ok(main.includes('renderer.setAnimationLoop(frame)'))
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},spot(){const a=players[active].root,b=a.getObjectByName('portrait-body'),arms=b.children.filter(v=>Math.abs(v.position.x)>.36&&Math.abs(v.position.x)<.39&&Math.abs(v.position.y-.795)<.01);return {x:a.position.x,y:a.position.y,z:a.position.z,pitch:b.rotation.x,stroke:arms.map(v=>v.quaternion.toArray()),park:!!scene.getObjectByName('seaside-waterpark')}}};renderer.setAnimationLoop(frame)`
const {outputFiles}=await build({stdin:{contents:main.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
const anchor=harbor('home',0)
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const touch=width<500,context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await context.newPage(),errors=[]
  const cdp=touch?await context.newCDPSession(page):undefined
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.goto(url)
  await page.fill('#pass','isolated-waterpark-qa');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review?.spot().park)
  await page.evaluate(({x,z})=>window.review.place(x,z),{x:anchor.x,z:anchor.start+1})
  const spot=()=>page.evaluate(()=>window.review.spot())
  const waitNear=async(p,r=.5)=>page.waitForFunction(({p,r})=>Math.hypot(window.review.spot().x-p.x,window.review.spot().z-p.z)<r,{p,r},{timeout:90000})
  const tap=locator=>touch?locator.tap():locator.click()
  if(touch)await tap(page.locator('#pocketMap [data-open]'));else await page.keyboard.press('KeyM')
  await page.waitForSelector('#isleMap[open]');await tap(page.locator('#isleMap [data-walk="waterpark"]'))
  await page.waitForSelector('#game.walking',{timeout:15000})
  await waitNear(waterparkGoal,.6);await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking'))
  assert.ok(Math.abs((await spot()).y-deck.y)<.08)
  await page.screenshot({path:`.local-only/waterpark-arrival-${width}.png`})
  // Real continuous mobile input uses the game's joystick with CDP touch events;
  // no direct position injection after the initial harbor staging.
  const controls={left:['KeyA',-30,0],right:['KeyD',30,0],up:['KeyW',0,-30],down:['KeyS',0,30]}
  async function move(direction,axis,limit,less){
   const [key,dx,dz]=controls[direction],test=({axis,limit,less})=>less?window.review.spot()[axis]<limit:window.review.spot()[axis]>limit
   if(await page.evaluate(test,{axis,limit,less}))return
   if(touch){
    const r=await page.locator('#pad').boundingBox();assert.ok(r)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2+dx,y:r.y+r.height/2+dz}]})
   }else await page.keyboard.down(key)
   try{await page.waitForFunction(test,{axis,limit,less},{timeout:20000})}
   finally{
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.keyboard.up(key)
   }
  }
  // Dry boardwalk -> deep pool -> visibly articulated swim -> dry boardwalk.
  await move('left','x',-16.7,true);await move('down','z',108,false)
  assert.ok((await spot()).y<deck.y-.3)
  await page.waitForFunction(()=>window.review.spot().pitch>.65)
  const stroke=await spot();await page.waitForFunction(a=>JSON.stringify(window.review.spot().stroke)!==JSON.stringify(a),stroke.stroke)
  await page.screenshot({path:`.local-only/waterpark-swim-${width}.png`})
  await move('right','x',-12.8,false);assert.ok(Math.abs((await spot()).y-deck.y)<.08)
  await move('up','z',waterparkLadder.z+.28,true)
  await page.waitForFunction(()=>document.querySelector('#use')&&!document.querySelector('#use').hidden&&/슬라이드|미끄럼틀/.test(document.querySelector('#use').textContent))
  if(touch)await tap(page.locator('#use'));else await page.keyboard.press('Space')
  await page.waitForFunction(()=>window.review.spot().y>2.25,{},{timeout:12000})
  await page.screenshot({path:`.local-only/waterpark-slide-${width}.png`})
  await waitNear(waterparkSlideEnd,.45)
  await page.waitForFunction(y=>window.review.spot().y<y,deck.y-.3)
  await page.waitForFunction(()=>window.review.spot().pitch>.65)
  // Swim from the splashdown point to the gate axis, back onto dry terrace.
  await move('up','z',waterparkGoal.z+.1,true)
  await move('right','x',-7.65,false)
  assert.ok(Math.abs((await spot()).y-deck.y)<.09)
  await page.screenshot({path:`.local-only/waterpark-return-${width}.png`})
  assert.deepEqual(errors,[]);console.log('PASS actual '+width+'x'+height+' map path, '+(touch?'touch':'keyboard')+' swimming, articulated stroke, slide climb/splash, terrace return')
  await context.close()
 }
}finally{await browser?.close();server.close()}
