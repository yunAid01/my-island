import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {viewYaw} from '../src/world/land/view.ts'

const source=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const font=await readFile('web/Jua-Regular.woff2')
const needle='renderer.setAnimationLoop(frame)'
assert.ok(source.includes(needle))
const hook=`
 window.cameraReview={
  place(wide){
   const a=players[active].root
   const spots=[[6,0],[-6,0],[6,-5],[-6,-5],[0,3]]
   const spot=spots.find(([x,z])=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dz])=>!scenery(x+dx,z+dz)&&walkingGround('home',0,x+dx,z+dz)!==null))
   if(!spot)throw Error('No clear test fixture')
   const [x,z]=spot,y=walkingGround('home',0,x,z)
   zoom=wide?1.85:1;resize();orbit.reset();reset()
   a.position.set(x,y,z);target.copy(a.position)
  },
  read(){
   const a=players[active].root,lens=zoom===1?walkLens:camera
   return {x:a.position.x,z:a.position.z,bearing:Math.atan2(lens.position.x-target.x,lens.position.z-target.z)}
  }
 };
 `+needle
const built=await build({stdin:{contents:source.replace(needle,hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):built.outputFiles[0].text)
 }else if(req.url==='/api/world'||req.url==='/api/weather'){
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(req.url==='/api/world'?{pilot:false}:{now:Date.now(),weather:null}))
 }else if(req.url==='/Jua-Regular.woff2'){res.setHeader('Content-Type','font/woff2');res.end(font)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only/fixed-camera',{recursive:true})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  for(const wide of [false,true]){
   for(const [key,dx,dz] of [['ArrowUp',0,-1],['ArrowRight',1,0],['ArrowDown',0,1],['ArrowLeft',-1,0]]){
    await page.evaluate(wide=>window.cameraReview.place(wide),wide)
    const before=await page.evaluate(()=>window.cameraReview.read())
    const baseYaw=wide?0:viewYaw
    await page.keyboard.down(key)
    try{
     await page.waitForFunction(({before,dx,dz})=>{const now=window.cameraReview.read();return (now.x-before.x)*dx+(now.z-before.z)*dz>.3},{before,dx,dz},{timeout:25000})
    }finally{await page.keyboard.up(key)}
    const after=await page.evaluate(()=>window.cameraReview.read())
    assert.ok(Math.abs(after.bearing-baseYaw)<.03,JSON.stringify({width,wide,key,after}))
    assert.ok(Math.abs((after.x-before.x)*dz-(after.z-before.z)*dx)<.15,JSON.stringify({before,after}))
    await page.waitForTimeout(250)
    const idle=await page.evaluate(()=>window.cameraReview.read())
    assert.ok(Math.abs(idle.bearing-baseYaw)<.03,'idle camera must not rotate')
   }
   await page.screenshot({path:'.local-only/fixed-camera/'+width+'-'+(wide?'wide':'near')+'.png'})
   console.log('PASS fixed camera cardinal arrows',width,wide?'wide':'near')
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser?.close();server.close()}
