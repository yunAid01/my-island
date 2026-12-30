import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'

// A local harness enters the real city controller/scene without logging in or
// asking an actual account to play. The fixture exposes position read-only.
const peek={name:'peek',setup(b){b.onLoad({filter:/render\/city-tour\.ts$/},async a=>({loader:'ts',contents:(await readFile(a.path,'utf8')).replace(' return {enter,',' return {place:(x:number,z:number)=>{point={x,z}},enter,')}))}}
const result=await build({plugins:[peek],stdin:{contents:`import * as T from 'three';import {cityTour} from './src/render/city/city-tour.ts';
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
  // The long walk down to the sea is skipped; the last steps to the pad are real.
  await page.waitForTimeout(600);await page.evaluate(()=>window.cityTest.place(0,42.6))
  await walk(page,'KeyA','x',-5.5,'lt')
  const heli=page.locator('[data-city-heli]')
  assert.equal(await heli.isEnabled(),true)
  if(mobile)await heli.tap();else await page.keyboard.press('KeyL')
  await page.waitForSelector('.city-play-tools[data-flight="tour"]',{timeout:150000})
  const y=await page.evaluate(()=>window.cityTest.speaker(0).position.y)
  assert.ok(y>34)
  const before=await page.evaluate(()=>window.cityTest.speaker(0).position.z)
  await page.keyboard.down('KeyW')
  try{await page.waitForFunction(z=>window.cityTest.speaker(0).position.z<z-2,before,{timeout:60000})}finally{await page.keyboard.up('KeyW')}
  await page.screenshot({path:`.local-only/city-heli-${name}.png`})
  if(mobile)await heli.tap();else await page.keyboard.press('KeyL')
  await page.waitForSelector('.city-play-tools[data-flight="idle"]',{timeout:200000})
  const p=await page.evaluate(()=>window.cityTest.point());assert.deepEqual([p.x,p.z],[-7,42]); assert.deepEqual(errors,[]);await page.close();console.log('city flight',name,'safe sightseeing flight and landing: OK')
 }
}finally{await browser.close();server.close()}

