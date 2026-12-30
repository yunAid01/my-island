import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fromTerminal,terminal,terminalSeats} from '../src/world/island-bus/terminal.ts'
// The bus terminal in the real game: walk in, sit down on the bench, get up.
// `node tools/bus-terminal-check.mjs 1280|390`; run `npm run build` first.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('bus-terminal'),info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),skip(n){const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},
aerial(x,y,z,u,v,w,fov=42){const c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,1,900);c.position.set(x,y,z);c.lookAt(u,v,w);const fog=scene.fog;scene.fog=null;const ratio=renderer.getPixelRatio();renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);renderer.render(scene,c);scene.fog=fog;const url=renderer.domElement.toDataURL();renderer.setPixelRatio(ratio);return url}};renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',()=>hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,width=Number(process.argv[2]??1280),height=width<600?844:800
await mkdir('.local-only/terminal',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600}),errors=[]
 page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>window.review?.ready(),undefined,{timeout:120000})
 // Noon first, then an evening with the lamps lit.
 const hour=h=>page.evaluate(h=>{const n=new Date(globalThis.islandClimate.now()+9*36e5),now=n.getUTCHours()+n.getUTCMinutes()/60;window.review.skip(((h-now+24)%24)*3600)},h)
 const shot=name=>page.screenshot({path:'.local-only/terminal/'+name+'-'+width+'.png'}),place=(p,yaw=0)=>page.evaluate(v=>window.review.place(...v),[...fromTerminal(p),yaw+terminal.yaw])
 const above=async(name,from,y,to,v,fov)=>{const [a,b]=fromTerminal(from),[c,d]=fromTerminal(to),url=await page.evaluate(q=>window.review.aerial(...q),[a,y,b,c,v,d,fov]);await writeFile('.local-only/terminal/'+name+'-'+width+'.png',Buffer.from(url.split(',')[1],'base64'))}
 const views=async when=>{await above('front'+when,[1.6,11.5],3.6,[0,0],1.75,36);await above('door'+when,[1.3,6.6],2.5,[-.2,0],1.45,44);await above('left'+when,[-8,9],4.2,[-.3,0],1.6,36);await above('air'+when,[5,22],15,[0,1],.5,46)}
 await hour(13);await place([1,4],Math.PI);await page.waitForTimeout(2500);await shot('outside')
 await place([5.5,2],2.6);await page.waitForTimeout(1500);await views('')
 console.log(await page.evaluate(()=>window.review.info()))
 await place([1.1,.15],0);await page.waitForTimeout(700);await shot('inside')
 await page.waitForFunction(()=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes('앉')});await page.click('#use');await page.waitForTimeout(1200);await shot('seated')
 const at=await page.evaluate(()=>window.review.at());assert.ok(terminalSeats.some(s=>Math.hypot(at[0]-s.x,at[2]-s.z)<.05),'not on the bench: '+at)
 await above('seated-close',[2.2,6.5],2.4,[.9,-.6],1,36)
 await hour(20.5);await page.waitForTimeout(1500);await views('-night')
 assert.deepEqual(errors,[]);console.log('ok',width)
}finally{await browser.close();server.close()}
