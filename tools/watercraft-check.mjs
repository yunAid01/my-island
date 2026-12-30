import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {createServer} from 'node:http'
// Isolated fixture: same real watercraft controller, renderer and purchase
// controls as the game, but synthetic wallet only, no account/API access.
const {outputFiles}=await build({stdin:{contents:`
 import {WebGLRenderer} from 'three'
 import {watercraftRide} from './src/render/boats/watercraft-ride.ts'
 import {uiFeel} from './src/render/hud/ui-feel.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 selectGuestStorage(0)
 const home={miles:3000}
 const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 document.querySelector('#game').prepend(renderer.domElement)
 renderer.setSize(innerWidth,innerHeight)
 const controller=watercraftRide({state:()=>home,save:()=>true,locked:()=>false,reset:()=>{},notice:()=>{},canLaunch:()=>true,role:()=>0,avatar:()=>undefined,wearing:()=>0,hat:()=>0})
 let time=0,x=0,z=0
 const frame=()=>{time+=1/30;controller.frame(renderer,x,z,1/30,time);requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
 window.qa={show:controller.show,home:()=>structuredClone(home),move:(a,b)=>{x=a;z=b},inside:controller.inside}
 `,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const baseHtml='<html><meta charset="utf-8"><style>body{margin:0}#game{position:relative;width:100vw;height:100vh}canvas{display:block;width:100%;height:100%}button{font:inherit;cursor:pointer;border:0}</style><div id="game"></div></html>'
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(baseHtml)})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 for(const [width,height] of [[1280,720],[390,844]].filter(([w])=>!process.argv[2]||w===+process.argv[2])){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.goto(url)
  await page.addScriptTag({content:outputFiles[0].text})
  const open=async()=>{await page.evaluate(()=>window.qa.show());await page.waitForSelector('#watercraftShop[open]')}
  const ride=async(id)=>{
   await page.locator('#watercraftShop [data-launch]').click()
   await page.waitForSelector('#watercraftHud:visible')
   await page.evaluate(()=>window.qa.move(.2,1))
   await page.waitForTimeout(900);await page.evaluate(()=>window.qa.move(0,0))
   assert.match(await page.locator('#watercraftHud b').textContent(),/m\/s/)
   await page.screenshot({path:'.local-only/watercraft-'+id+'-'+width+'.png'})
   await page.locator('#watercraftHud button').click()
   assert.equal(await page.evaluate(()=>window.qa.inside()),false)
  }
  await open()
  assert.ok(await page.locator('[data-craft=yacht]').isDisabled())
  await page.waitForFunction(()=>[...document.querySelectorAll('#watercraftShop img')].every(i=>i.naturalWidth>0),undefined,{timeout:20000})
  await page.screenshot({path:'.local-only/watercraft-shop-'+width+'.png'})
  await ride('raft')
  for(const id of ['banana','motorboat','yacht']){
   await open();await page.locator('[data-craft='+id+']').click()
   assert.ok(await page.locator('[data-craft='+id+']').isDisabled())
   await ride(id)
  }
  const home=await page.evaluate(()=>window.qa.home())
  assert.equal(home.miles,570)
  assert.deepEqual(home.watercraft,{owned:['banana','motorboat','yacht'],equipped:'yacht'})
  assert.deepEqual(errors,[])
  console.log('PASS actual control render, purchase and exit',width,height)
  await page.close()
 }
}finally{await browser?.close();server.close()}
