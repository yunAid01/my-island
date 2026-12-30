import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {harbor} from '../src/world/harbor/harbor.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.harborQA={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('fixture ground invalid');a.position.set(x,y,z);a.rotation.y=-Math.PI/2;target.copy(a.position);reset()},pose(){const p=players[active].root.position;return {x:p.x,y:p.y,z:p.z}},input(){return movement.axes()}}; renderer.setAnimationLoop(frame)`
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,dock=harbor('home',0)
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.evaluate(z=>window.harborQA.place(0,z),dock.start+17.6)
  await page.waitForTimeout(500)
  await page.screenshot({path:'.local-only/terrace-approach-'+width+'.png'})
  const cdp=width===390?await page.context().newCDPSession(page):null
  if(cdp)await page.evaluate(()=>document.getElementById('pad').addEventListener('pointerdown',e=>window.harborQA.pointerType=e.pointerType))
  const move=async(dir,wait)=>{
   const key=dir<0?'ArrowLeft':'ArrowRight'
   if(cdp){
    const b=await page.locator('#pad').boundingBox()
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*(dir<0?.09:.91),y:b.y+b.height/2,id:0}]})
   }else await page.keyboard.down(key)
   try{
    await page.waitForFunction(dir=>window.harborQA.input().x*dir>.9,dir)
    if(cdp)assert.equal(await page.evaluate(()=>window.harborQA.pointerType),'touch')
    await page.waitForFunction(wait,null,{timeout:60000})
   }finally{
    if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.keyboard.up(key)
   }
   await page.waitForFunction(()=>window.harborQA.input().x===0&&window.harborQA.input().z===0&&document.getElementById('knob').style.transform==='none')
   await page.waitForTimeout(250)
   const stopped=await page.evaluate(()=>window.harborQA.pose())
   await page.waitForTimeout(400)
   const after=await page.evaluate(()=>window.harborQA.pose())
   assert.ok(Math.hypot(after.x-stopped.x,after.z-stopped.z)<.05,JSON.stringify({stopped,after}))
  }
  await move(-1,()=>window.harborQA.pose().x<-7)
  const now=await page.evaluate(()=>window.harborQA.pose())
  assert.ok(Math.abs(now.y-(dock.y+.84))<.22,JSON.stringify(now))
  await page.screenshot({path:'.local-only/terrace-top-'+width+'.png'})
  await move(1,()=>window.harborQA.pose().x>-1.5)
  const end=await page.evaluate(()=>window.harborQA.pose())
  assert.ok(Math.abs(end.y-dock.y)<.2,JSON.stringify(end))
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' '+(cdp?'touch pointer':'keyboard')+' walk up harbor terrace, stop on release and return to pier')
  await page.close()
 }
}finally{await browser?.close();server.close()}