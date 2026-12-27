import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
const {outputFiles}=await build({entryPoints:['tools/pilots/campus-visual/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url==='/scene.js'?'text/javascript':'text/html')
 res.end(req.url==='/scene.js'?outputFiles[0].contents:'<!doctype html><html lang="ko"><meta charset=utf-8><style>body{margin:0;overflow:hidden}canvas{display:block}</style><canvas></canvas><script type=module src="/scene.js"></script>')})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 for(const [name,width,height] of process.env.CAMPUS_MASTERPLAN_ONLY?[['masterplan',1600,1000]]:[['overview',1440,900],['street',1440,900],['mobile',390,844],['hero',1440,900]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GL_INVALID/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base+'/?view='+name);await page.waitForFunction(()=>window.campusStats?.triangles>0,null,{timeout:60000})
  const stats=await page.evaluate(()=>window.campusStats);assert.ok(stats.calls<130&&stats.triangles<250000,JSON.stringify(stats));assert.deepEqual(errors,[])
  if(process.env.CAMPUS_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.CAMPUS_SCREENSHOT_PREFIX+'-'+name+'.png'})
  console.log('PASS campus WebGL',name,stats);await page.close()
 }
}finally{await browser?.close();server.close()}
