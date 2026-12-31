import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {setWestStationLayout} from '../src/world/city/city.ts'
// The minibuses in the real game: talk to 복슬이, ride over, ride back, walk.
// `node tools/island-bus-check.mjs 1280|390 [bridge] [look|ride|walk|call]` (`call` is for line 4); run `npm run build` first.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train')&&scene.getObjectByName('island-buses')?.children.length>=12,dazed:()=>!!newTown.ready()?.ride.daze.on(),riding:()=>!!newTown.ready()?.ride.riding(),
clock:()=>railClock(),skip(n){const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},
info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
aerial(x,y,z,u,v,w,fov=42){const c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,1,900);c.position.set(x,y,z);c.lookAt(u,v,w);const fog=scene.fog;scene.fog=null;renderer.setRenderTarget(null);const ratio=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);renderer.render(scene,c);scene.fog=fog;const url=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(ratio);return url}};renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const contents="import {railClock} from './world/island-rail/footing.ts'\n"+src.replace('renderer.setAnimationLoop(frame)',()=>hook)
const {outputFiles}=await build({stdin:{contents,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only/bus',{recursive:true})
setWestStationLayout(true)
const width=Number(process.argv[2]??1280),i=Number(process.argv[3]??0),part=process.argv[4],height=width<600?844:800
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600}),errors=[]
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review)
 await page.waitForFunction(()=>window.review.ready(),undefined,{timeout:120000})
 // By day, unless NIGHT is set.
 if(!process.env.NIGHT)await page.evaluate(()=>{const now=new Date(globalThis.islandClimate.now()+9*36e5),h=now.getUTCHours()+now.getUTCMinutes()/60;window.review.skip(((13-h+24)%24)*3600)})
 await page.waitForTimeout(1500)
 const file=name=>'.local-only/bus/'+i+'-'+name+'-'+width+'.png',shot=name=>page.screenshot({path:file(name)})
 const above=async(name,...view)=>{const url=await page.evaluate(v=>window.review.aerial(...v),view);await writeFile(file(name),Buffer.from(url.split(',')[1],'base64'))}
 await mkdir(process.env.OUT,{recursive:true})
 const V=JSON.parse(await readFile('/tmp/views3.json','utf8'))
 for(const [n,[at,view]] of Object.entries(V)){
  await page.evaluate(v=>window.review.place(...v),at);await page.waitForTimeout(1200)
  const url=await page.evaluate(v=>window.review.aerial(...v),view);await writeFile(process.env.OUT+'/'+n+'.png',Buffer.from(url.split(',')[1],'base64'))}
 console.log('errors',errors.length)
}finally{await browser.close();server.close()}
