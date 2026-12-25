import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'

// A local harness enters the real city controller/scene without logging in or
// asking an actual account to play. The fixture exposes position read-only.
const result=await build({stdin:{contents:`import * as T from 'three';import {cityTour} from './src/render/city.ts';
const renderer=new T.WebGLRenderer({antialias:false});renderer.setSize(innerWidth,innerHeight);document.getElementById('game').append(renderer.domElement);
const tour=cityTour({role:()=>0,avatar:()=>undefined,wearing:()=>0,hat:()=>undefined,online:false,openChat:()=>{},reset:()=>{},leave:()=>{document.body.dataset.left='yes'}});
window.cityTest=tour;let prev=performance.now();function frame(t){const dt=Math.min(.05,(t-prev)/1000);prev=t;tour.frame(renderer,dt,t/1000,[]);requestAnimationFrame(frame)}requestAnimationFrame(frame);tour.enter();`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'esm',platform:'browser',logLevel:'silent'})
const server=createServer((req,res)=>{
 if(req.url==='/game.js'){res.setHeader('Content-Type','application/javascript');return res.end(result.outputFiles[0].contents)}
 res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{display:block}</style><div id="game"></div><script type="module" src="/game.js"></script>')
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
async function walk(page,key,axis,goal,compare){
 await page.keyboard.down(key)
 try{await page.waitForFunction(({axis,goal,compare})=>{const n=window.cityTest.point()[axis];return compare==='gt'?n>=goal:n<=goal},{axis,goal,compare},{timeout:30000})}finally{await page.keyboard.up(key)}
}
try{
 for(const [name,width,height,mobile] of [['desktop',1200,720,false],['mobile',390,844,true]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile});const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.goto(url);await page.locator('[data-city-skip]').click()
  await page.locator('.city-play-tools:visible').waitFor({timeout:30000})
  await walk(page,'KeyD','x',7,'gt');await walk(page,'KeyS','z',-18.5,'gt')
  const car=page.locator('[data-city-car]')
  assert.match(await car.textContent(),/별빛 순찰차/)
  if(mobile)await car.tap();else await page.keyboard.press('KeyF')
  await page.waitForSelector('.city-play-tools[data-riding="police"][data-stars="2"]')
  await page.screenshot({path:`.local-only/city-police-${name}.png`})
  const before=await page.evaluate(()=>window.cityTest.point())
  // On touch screens, drive using the real city joystick; on desktop use WASD.
  if(mobile){const pad=page.locator('.citypad'),b=await pad.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+9);try{await page.waitForFunction(z=>window.cityTest.point().z<z-1,before.z,{timeout:20000})}finally{await page.mouse.up()}}
  else await walk(page,'KeyW','z',before.z-1,'lt')
  const after=await page.evaluate(()=>window.cityTest.point());assert.ok(after.z<before.z-1)
  // Stop and let the local mascot catch the player. Existing train safely exits.
  await page.waitForFunction(()=>document.querySelector('#futureCity output')?.textContent.includes('장난 추방'),null,{timeout:45000})
  await page.locator('[data-city-skip]').click();await page.waitForSelector('body[data-left="yes"]',{timeout:30000})
  assert.deepEqual(errors,[]);await page.close();console.log('city play',name,'police car, driving, capture and return: OK')
 }
}finally{await browser.close();server.close()}
