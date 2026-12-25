import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'

// Real renderer/transport with a local synthetic peer; no production traffic.
const src=await readFile('src/main.ts','utf8')
const hook='renderer.setAnimationLoop(frame)'
assert.ok(src.includes(hook))
const probe='let review=false,reviewFrames=[];window.peerReview={start:()=>{reviewFrames=[];review=true},stop:()=>{review=false;return reviewFrames},ready:()=>!!live?.partner()&&players[1-active].root.visible};renderer.setAnimationLoop(()=>{frame();if(review){const p=players[1-active].root,q=live?.partner();if(q&&p.visible)reviewFrames.push({t:performance.now(),x:p.position.x,z:p.position.z,target:q.x})}})'
const {outputFiles}=await build({stdin:{contents:src.replace(hook,probe),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const js=outputFiles[0].text
let html=await readFile('web/index.html','utf8')
for(const name of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
 const part=await readFile('web/'+name,'utf8')
 html=html.replace('<!--'+name+'-->',()=>name.endsWith('.css')?'<style>'+part+'</style>':part)
}
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  if(req.headers['x-island-role']==='choose'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({group:'owners'}))}
  res.setHeader('X-Island-Room','peer-motion-qa');res.setHeader('Content-Type','text/plain');return res.end(js)
 }
 if(req.url.startsWith('/api/')){res.statusCode=401;return res.end()}
 res.setHeader('Content-Type','text/html');res.end(html)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
const metrics=[]
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height,period] of [[1280,720,540],[390,844,1020]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let socket,topic,serial=0,senderX=-5.4,sent=0
  await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','low'))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{
   const m=JSON.parse(raw)
   if(m.event==='phx_join'){socket=ws;topic=m.topic;ws.send(JSON.stringify({event:'phx_reply',topic,ref:m.ref,payload:{status:'ok'}}))}
   else if(m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  }))
  const send=()=>{
   assert.ok(socket)
   socket.send(JSON.stringify({topic,event:'broadcast',payload:{event:'pose',payload:{
    role:1,zone:'home',seed:0,x:senderX,y:0,z:1.6,yaw:Math.PI/2,wave:false,action:'',age:0,session:'local-motion-test',revision:0,serial:++serial
   }}}));sent++
  }
  await page.goto(base);await page.fill('#pass','qa-only');await page.click('#login button[type=submit]')
  await page.selectOption('#mode','0');await page.click('#login button[type=submit]')
  await page.waitForFunction(()=>!!window.peerReview,{},{timeout:120000})
  for(let tries=0;!socket&&tries<50;tries++)await sleep(100)
  send();await page.waitForFunction(()=>window.peerReview.ready(),{},{timeout:60000})
  await page.evaluate(()=>window.peerReview.start())
  const steps=period<600?8:4
  for(let i=0;i<steps;i++){await sleep(period);senderX+=2.5*period/1000;send()}
  await sleep(period+400)
  const frames=await page.evaluate(()=>window.peerReview.stop())
  assert.ok(frames.length>=15,'too few visible rendered frames')
  const first=frames.findIndex(f=>f.target>-5.3),last=frames.findIndex(f=>f.target>=senderX-.001)
  assert.ok(first>=0&&last>first,'not all packets arrived')
  const active=frames.slice(first,last+1)
  let moving=0,peak=0
  for(let i=1;i<active.length;i++){
   const a=active[i-1],b=active[i],d=Math.hypot(b.x-a.x,b.z-a.z)
   if(d>.002)moving++
   peak=Math.max(peak,d/Math.max(.001,(b.t-a.t)/1000))
   assert.ok(b.x<=b.target+.001,'render extrapolated beyond confirmation')
  }
  const fraction=moving/Math.max(1,active.length-1),end=frames.at(-1)
  assert.ok(fraction>.65,'remote kept stopping: '+fraction)
  assert.ok(Math.abs(end.x-senderX)<.08,'remote did not settle')
  assert.deepEqual(errors,[])
  const result={width,period,sent,frames:active.length,movingFraction:fraction,peakSpeed:peak,endError:Math.abs(end.x-senderX)}
  metrics.push(result);console.log('PASS',JSON.stringify(result))
  await page.close()
 }
 await mkdir('.local-only',{recursive:true});await writeFile('.local-only/peer-motion-metrics.json',JSON.stringify(metrics,null,2))
}finally{await browser?.close();server.close()}
