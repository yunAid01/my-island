import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
const {outputFiles}=await build({entryPoints:['tools/pilots/campus-visual/walk-page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url==='/scene.js'?'text/javascript':'text/html')
 res.end(req.url==='/scene.js'?outputFiles[0].contents:'<!doctype html><html lang="ko"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow:hidden}canvas{display:block}</style><canvas></canvas><script type=module src="/scene.js"></script>')})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 for(const mobile of process.env.CAMPUS_PHONE_ONLY?[true]:[false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:750},hasTouch:mobile,isMobile:mobile}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.waitForFunction(()=>window.campusVisitState?.open&&window.campusVisitState.triangles>0,null,{timeout:60000})
  const read=()=>page.evaluate(()=>window.campusVisitState),start=await read()
  if(mobile){
   const pad=await page.locator('#campusVisit .pad').boundingBox(),cdp=await page.context().newCDPSession(page)
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   await send('touchStart',[{x:pad.x+pad.width/2,y:pad.y+14}])
   await page.waitForFunction(z=>window.campusVisitState.point.z<z-1,start.point.z,{timeout:30000})
   await send('touchEnd',[])
  }else{
   await page.keyboard.down('KeyW')
   await page.waitForFunction(z=>window.campusVisitState.point.z<z-1,start.point.z,{timeout:30000})
   await page.keyboard.up('KeyW')
  }
  const moved=await read();assert.ok(moved.open&&moved.point.z<start.point.z-1)
  if(process.env.CAMPUS_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.CAMPUS_SCREENSHOT_PREFIX+'-'+(mobile?'mobile':'desktop')+'.png'})
  await page.locator('[data-campus-return]').click();await page.waitForFunction(()=>!window.campusVisitState.open)
  const end=await read();assert.equal(end.leaves,1);assert.equal(end.resets,2);assert.deepEqual(errors,[])
  console.log('PASS peaceful campus',mobile?'touch':'keyboard',JSON.stringify({start,moved,end}));await page.close()
 }
}finally{await browser?.close();server.close()}
