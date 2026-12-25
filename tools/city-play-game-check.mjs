import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {payFare} from './travel-pass.mjs'
import {outbound} from '../src/world/travel-fares.ts'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={cityPoint:()=>city.point(),stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries})};renderer.setAnimationLoop(frame)`
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true});let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:333})))
  await page.fill('#pass','qa-city');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#graphicsQuality');await page.selectOption('#qualityMode',width===390?'low':'standard');await page.keyboard.press('Escape')
  await page.keyboard.press('KeyM');await page.locator('[data-walk="station"]').click()
  await page.waitForSelector('#use:has-text("미래도시행 열차 타기")',{timeout:150000})
  const stock=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}')),before=(await stock()).miles
  await page.click('#use');await payFare(page);await page.locator('[data-city-skip]').click();await page.waitForSelector('.city-play-tools:visible',{timeout:30000})
  // A software-browser sample is a performance proxy, not real-phone FPS.
  const samples=await page.evaluate(async()=>{const start=performance.now(),ms=[];let last=start
   await new Promise(resolve=>{function frame(now){ms.push(now-last);last=now;if(now-start>=2000)resolve();else requestAnimationFrame(frame)}requestAnimationFrame(frame)})
   ms.shift();ms.sort((a,b)=>a-b);return {frames:ms.length,medianMs:ms[Math.floor(ms.length/2)],p95Ms:ms[Math.min(ms.length-1,Math.floor(ms.length*.95))],...window.review.stats()}
  })
  console.log('City fixed view browser proxy',width,height,JSON.stringify(samples))
  async function walk(key,axis,goal,gt){await page.keyboard.down(key);try{await page.waitForFunction(({axis,goal,gt})=>gt?window.review.cityPoint()[axis]>=goal:window.review.cityPoint()[axis]<=goal,{axis,goal,gt},{timeout:30000})}finally{await page.keyboard.up(key)}}
  await walk('KeyD','x',7,true);await walk('KeyS','z',-18.5,true)
  if(width===390)await page.locator('[data-city-car]').tap();else await page.keyboard.press('KeyF')
  await page.waitForSelector('.city-play-tools[data-riding="police"][data-stars="2"]')
  const start=await page.evaluate(()=>window.review.cityPoint())
  if(width===390){
   const b=await page.locator('.citypad').boundingBox(),cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+9}]})
   try{await page.waitForFunction(p=>Math.hypot(window.review.cityPoint().x-p.x,window.review.cityPoint().z-p.z)>1,start,{timeout:20000})}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  }else{
   await page.keyboard.down('KeyW')
   try{await page.waitForFunction(p=>Math.hypot(window.review.cityPoint().x-p.x,window.review.cityPoint().z-p.z)>1,start,{timeout:20000})}finally{await page.keyboard.up('KeyW')}
  }
  await page.screenshot({path:`.local-only/city-play-game-${width}.png`})
  await page.waitForFunction(()=>document.querySelector('#futureCity output')?.textContent.includes('장난 추방'),null,{timeout:45000})
  await page.click('[data-city-skip]');await page.waitForSelector('#futureCity',{state:'hidden',timeout:30000})
  assert.equal((await stock()).miles,before-outbound.city);assert.deepEqual(errors,[]);console.log('PASS actual game station, police car +2 stars, driving, safe forced home return, only the fare spent',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
