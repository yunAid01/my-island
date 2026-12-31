import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {haunts} from '../src/world/nature/insect-haunts.ts'
import {insects,bugSpec,bugAvailable,bugAnchor} from '../src/world/nature/insects.ts'
// Every travel island insect is really drawn beside a player who stands at its spot.
// `haunts` instead checks the extra places on the home island, and pictures those given after it.
// Needs `npm run build` first. `node tools/insect-game-check.mjs 12,13` checks a part.
const home=process.argv[2]==='haunts',shots=(process.argv[3]??'0,3,20').split(',').map(Number)
const code={clear:0,rain:61,snow:71},pick=home?[]:process.argv[2]?.split(',').map(Number)??insects.map((_,i)=>i).filter(i=>(bugSpec(i)?.region??'home')!=='home')
const plan=pick.map(i=>{
 const spec=bugSpec(i),region=spec?.region??'home',weather={at:0,code:code[spec?.weather??'clear'],temp:12,humidity:50,cloud:0,wind:0}
 for(let now=Date.UTC(2026,(spec?.month?.[0]??12)-1,30,3);;now+=1800000){
  const ctx={region,seed:0,now,weather}
  if(bugAvailable(i,ctx))return {i,region,now,weather,...bugAnchor(i,ctx)}
 }
})
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={clear:(x,z)=>[[0,0],[-.45,0],[.45,0],[0,1.6]].every(([a,b])=>!scenery(x+a,z+b)),go(zone,x,z){tour.resume({zone,seed:0,x,z,yaw:Math.PI/2,route:2})},hold:tool=>hold(tool),where:()=>tour.trip.where(),
bug(name){const o=scene.getObjectByName(name);if(!o)return null;let shown=true;for(let p=o;p;p=p.parent)shown&&=p.visible;const p=o.position.clone().project(walkLens);return {shown,x:p.x,y:p.y}}};
islandHud();`
assert.ok(src.includes(';islandHud();'))
const {outputFiles}=await build({stdin:{contents:src.replace(';islandHud();',()=>';\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:700}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 for(const {i,region,now,weather,x,z} of plan){
  await page.evaluate(([zone,x,z,now,weather])=>{Object.assign(globalThis.islandClimate,{now:()=>now,weather:()=>weather});window.review.go(zone,x,z);window.review.hold('bugnet')},[region,x-1.5,z+.5,now,weather])
  await page.waitForFunction(([zone,i])=>window.review.where()===zone&&window.review.bug('meadow-bug-'+i)?.shown,[region,i],{timeout:15000}).catch(()=>{})
  await page.waitForTimeout(1200)
  const bug=await page.evaluate(i=>window.review.bug('meadow-bug-'+i),i)
  await page.screenshot({path:'.local-only/insect-'+i+'.jpg',type:'jpeg',quality:85})
  assert.ok(await page.evaluate(([x,z])=>window.review.clear(x,z),[x,z]),insects[i].name+' is inside scenery')
  assert.ok(bug?.shown,insects[i].name+' is not drawn on '+region)
  assert.ok(Math.abs(bug.x)<1&&Math.abs(bug.y)<1,insects[i].name+' is outside the view')
  console.log('ok',region,insects[i].name)
 }
 if(home){
  await page.evaluate(()=>window.review.go('home',0,12))
  await page.waitForTimeout(5000)
  const shut=await page.evaluate(list=>list.flatMap(([,x,z],k)=>window.review.clear(x,z)?[]:[[k,x,z]]),haunts)
  console.log('blocked haunts',JSON.stringify(shut))
  for(const k of shots){const [i,x,z]=haunts[k]
   await page.evaluate(([x,z])=>{window.review.go('home',x-1.5,z+.5);window.review.hold('bugnet')},[x,z])
   await page.waitForTimeout(2500)
   const bug=await page.evaluate(k=>window.review.bug('haunt-bug-'+k),k)
   await page.screenshot({path:'.local-only/insect-haunt-'+String(k).padStart(2,'0')+'.jpg',type:'jpeg',quality:85})
   console.log(k,insects[i].name,JSON.stringify(bug));assert.ok(bug?.shown)
   await page.keyboard.press('KeyF');await page.waitForTimeout(700)
   await page.screenshot({path:'.local-only/insect-net-'+String(k).padStart(2,'0')+'.jpg',type:'jpeg',quality:85})
   assert.equal(await page.evaluate(k=>window.review.bug('haunt-bug-'+k).shown,k),false,'a caught one leaves its spot')
  }
  assert.deepEqual(shut,[])
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
