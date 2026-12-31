import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {ids} from '../src/world/land/terrain.ts'
import {counter,stores} from '../src/world/shops/port-shops.ts'
// Every pier stall answers to Space, and at 리스항구 the ship has its own spot.
// Needs `npm run build` first. `node tools/port-stall-check.mjs [1280|390] [home,ice,...]`
const width=Number(process.argv[2]??1280),zones=process.argv[3]?.split(',')??ids,dir='.local-only/port-stall/'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={go(zone,x,z,yaw=0){tour.resume({zone,seed:0,x,z,yaw,route:2})},
day(){const now=new Date(globalThis.islandClimate.now()+9*36e5),h=now.getUTCHours()+now.getUTCMinutes()/60,c=globalThis.islandClimate,was=c.now,n=((13-h+24)%24)*36e5;c.now=()=>was()+n},
ready:()=>!!scene.getObjectByName('island-cruise'),
aerial(x,y,z,u,v,w,fov=42){const c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.3,900);c.position.set(x,y,z);c.lookAt(u,v,w);const fog=scene.fog;scene.fog=null;renderer.setRenderTarget(null);renderer.render(scene,c);scene.fog=fog;return renderer.domElement.toDataURL('image/png')}};
islandHud();`
assert.ok(src.includes('\nislandHud();'))
const {outputFiles}=await build({stdin:{contents:src.replace('\nislandHud();',()=>'\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));await mkdir(dir,{recursive:true})
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width,height:width<600?844:800},hasTouch:width<600}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>window.review?.ready(),undefined,{timeout:120000});await page.evaluate(()=>window.review.day())
 const go=(...at)=>page.evaluate(at=>window.review.go(...at),at),label=()=>page.evaluate(()=>{const u=document.querySelector('#use');return u.hidden?'':u.textContent})
 const shows=async(text,where)=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text,{timeout:15000}).catch(async()=>assert.fail(where+': wanted '+text+', got '+await label()))
 for(const id of zones){
  // The whole width of the pier in front of the stall, not just its middle; on 아마존섬 the guide stands right beside it.
  const c=counter(id,0)
  for(const [dx,dz] of id==='amazon'?[[0,0],[0,.7]]:[[0,0],[-1.6,0],[.4,1.2],[.4,-1.2]]){await go(id,c.x+dx,c.z+dz,Math.PI/2);await page.waitForTimeout(id==='home'?300:900);await shows(stores[id].name,id+' '+dx+' '+dz)}
  if(id!=='home')await go(id,c.x,c.z,Math.PI/2)
  await page.waitForTimeout(500);await page.screenshot({path:dir+id+'-'+width+'.png'})
  if(id==='home'||id==='ice'){await page.keyboard.press('Space');await page.locator('.portTitle').first().waitFor();await page.screenshot({path:dir+id+'-open-'+width+'.png'});await page.keyboard.press('Escape');await page.waitForTimeout(400)}
  console.log('ok',id)
  if(id!=='home')continue
  for(const x of [-1.3,0,1.3])for(const z of [139,140.5,142]){await go('home',x,z);await page.waitForTimeout(250);await shows('유람선','pier end '+x+' '+z)}
  const see=async(name,...at)=>{const url=await page.evaluate(at=>window.review.aerial(...at),at);await (await import('node:fs/promises')).writeFile(dir+name+'-'+width+'.png',Buffer.from(url.split(',')[1],'base64'))}
  await page.keyboard.press('m');await page.waitForTimeout(1500);await page.screenshot({path:dir+'map-'+width+'.png'});await page.keyboard.press('Escape');
  await go('home',0,141);await page.waitForTimeout(2500);await page.screenshot({path:dir+'pier-end-'+width+'.png'})
  await see('stage',-7.2,3.4,148.4,-3.3,1,140.8,40);await see('stall',-3.2,3.2,137.4,3.2,.9,c.z,40);await see('both',-9,9,152,.3,0,135.5,44);await see('town',0,17,163,0,0,118,46)
 }
 assert.deepEqual(errors,[]);console.log('PASS '+width+' stalls and ship each have their own spot')
}finally{await browser.close();server.close()}
