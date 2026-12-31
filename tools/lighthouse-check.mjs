import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {climb,crossings,onDeck,seaSeats,spot,tower} from '../src/world/homestead/lighthouse.ts'
// Up the lighthouse in the real game: over the bridge, then holding one key all
// the way to the deck, and down onto a seat. Run `npm run build` first.
// `node tools/lighthouse-check.mjs 1280|390`
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8'),loop='renderer.setAnimationLoop(frame)'
assert.ok(src.includes(loop))
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train'),skip(n){const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},
info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
see(){const p=players[active].root.position,out=new T.Vector3(p.x,p.y+1,p.z).project(walkLens);return {x:+out.x.toFixed(2),y:+out.y.toFixed(2),lens:walkLens.position.toArray().map(n=>+n.toFixed(1))}}};${loop}`
const {outputFiles}=await build({stdin:{contents:src.replace(loop,()=>hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,width=Number(process.argv[2]??1280)
await mkdir('.local-only/lighthouse',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width,height:width<600?844:800},hasTouch:width<600}),errors=[]
 page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForFunction(()=>window.review?.ready(),undefined,{timeout:120000})
 if(!process.env.NIGHT)await page.evaluate(()=>{const now=new Date(globalThis.islandClimate.now()+9*36e5),h=now.getUTCHours()+now.getUTCMinutes()/60;window.review.skip(((13-h+24)%24)*3600)})
 const shot=name=>page.screenshot({path:`.local-only/lighthouse/${name}-${width}.png`}),at=()=>page.evaluate(()=>window.review.at())
 const put=async(p,yaw,name)=>{await page.evaluate(a=>window.review.place(...a),[p.x,p.z,yaw]);await page.waitForTimeout(1600);await shot(name);console.log(name,JSON.stringify(await page.evaluate(()=>({...window.review.see(),...window.review.info()}))))}
 const [a,b]=crossings,yaw=c=>Math.atan2(c.ux,c.uz)
 await put(spot(a,-2.4),yaw(a),'gate');await put(spot(b,b.long*.62),yaw(b),'bridge')
 const r=(tower.foot+tower.broad)/2,on=(q,t)=>({x:tower.x+q*Math.sin(tower.face+t),z:tower.z+q*Math.cos(tower.face+t)})
 await put(on(r,.12),tower.face+Math.PI/2,'start')
 // One key per flight, and a few steps in over the gallery between them.
 const marks=[2,7,12,16,20,24];let top=0
 const hold=async(key,done)=>{
  await page.keyboard.down(key);let stuck=0,last=await at();const from=Date.now()
  while(Date.now()-from<60000){
   await page.waitForTimeout(150);const p=await at(),h=p[1]-6.9,{x,y}=await page.evaluate(()=>window.review.see()),r=Math.hypot(p[0]-tower.x,p[2]-tower.z)
   assert.ok(Math.abs(x)<.75&&Math.abs(y)<.8,`walker leaves the picture at ${h}: ${x},${y}`)
   if(marks.length&&h>marks[0]){marks.shift();await shot('climb-'+Math.round(h))}
   stuck=Math.hypot(p[0]-last[0],p[2]-last[2])<.03?stuck+1:0;last=p;top=Math.max(top,h)
   if(stuck>6||done(r,((Math.atan2(p[0]-tower.x,p[2]-tower.z)-tower.face)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),h))break
  }
  await page.keyboard.up(key);console.log(key,'to',last.map(n=>n.toFixed(2)).join(),((Date.now()-from)/1000).toFixed(0)+' s')
 }
 await hold('ArrowRight',()=>false);await shot('stop');await hold('ArrowUp',r=>r<6.7);await hold('ArrowRight',(r,a)=>a>.12&&a<3)
 await hold('ArrowUp',r=>r<5);await hold('ArrowRight',()=>false);await hold('ArrowUp',r=>r<3);await shot('top')
 assert.ok(top>tower.height-.1,'the deck is reached')
 await put(on(2,0),tower.face,'deck');assert.ok(onDeck(...(await at()).filter((_,i)=>i!==1)))
 await page.evaluate(([x,z])=>window.review.place(x,z),[seaSeats[1].x*.6+tower.x*.4,seaSeats[1].z*.6+tower.z*.4]);await page.waitForTimeout(900)
 console.log('use:',await page.textContent('#use'));await page.click('#use');await page.waitForTimeout(2500);await shot('seat')
 console.log('highest',top.toFixed(2));assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
