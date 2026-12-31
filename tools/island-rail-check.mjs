import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {stops,stopPoint} from '../src/world/island-rail/stops.ts'
import {railCrossings} from '../src/world/island-rail/route.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {hamletLots} from '../src/world/homestead/hamlet.ts'
import {fireSite} from '../src/world/homestead/campfire.ts'
import {trainAt,trainFront,waitFor} from '../src/world/island-rail/timetable.ts'
import {railAt} from '../src/world/island-rail/line.ts'
// The wider island in the real game: homes, roads, stations, and one ride.
// `node tools/island-rail-check.mjs 1280 [look|ride|daze]` runs one screen size.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train')&&!!scene.getObjectByName('campfire-wood'),dazed:()=>!!newTown.ready()?.ride.daze.on(),riding:()=>!!newTown.ready()?.ride.riding(),
clock:()=>railClock(),skip(n){const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},
info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
aerial(x,y,z,u,v,w,fov=42){const c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,1,900);c.position.set(x,y,z);c.lookAt(u,v,w);const fog=scene.fog;scene.fog=null;renderer.setRenderTarget(null);renderer.render(scene,c);scene.fog=fog;return renderer.domElement.toDataURL('image/png')}};renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const contents="import {railClock} from './world/island-rail/footing.ts'\n"+src.replace('renderer.setAnimationLoop(frame)',()=>hook)
const {outputFiles}=await build({stdin:{contents,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only/rail',{recursive:true})
async function visit(browser,width,height,part){
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review)
 await page.waitForFunction(()=>window.review.ready(),undefined,{timeout:120000})
 const file=name=>'.local-only/rail/'+name+'-'+width+'.png'
 const shot=name=>page.screenshot({path:file(name)})
 const go=async(name,{x,z},yaw=0)=>{await page.evaluate(([x,z,yaw])=>window.review.place(x,z,yaw),[x,z,yaw]);await page.waitForTimeout(500);await shot(name)}
 const above=async(name,...view)=>{const url=await page.evaluate(v=>window.review.aerial(...v),view);await writeFile(file(name),Buffer.from(url.split(',')[1],'base64'))}
 if(!part||part==='look'){
  await above('above',0,235,205,0,0,12);await above('west-home',-92,34,100,-114,0,50);await above('east-home',150,34,-2,118,0,-44);await above('north-home',-86,34,0,-116,0,-44)
  await above('hamlet',-42,30,116,-27,0,76);await above('square',-2,34,12,0,0,-30);await above('street',4,44,62,1,0,24);await above('market',14,24,86,8,0,54);await above('tunnel',30,26,-28,8,2,-62);await above('harbour',20,36,122,2,0,78)
  await go('plaza',{x:0,z:2});await go('high-road',{x:3,z:17});await go('botta',{x:52.6,z:86.5});await go('fire',{x:2.6,z:-18.2},Math.PI)
  for(const h of mainHomes)await go('home-'+h.role,{x:h.door.x,z:h.door.z+3})
  for(const s of stops)await go('stop-'+s.id,stopPoint(s,0,-1.4),s.ry)
  for(const [i,[x,z]] of railCrossings.entries())await go('crossing-'+i,{x,z:z+(i<4?3.6:4)})
  await go('terrace',{x:hamletLots[1][0],z:hamletLots[1][1]+4.6});await go('ring',{x:fireSite.x+7,z:fireSite.z+3})
  await page.keyboard.press('m');await page.waitForTimeout(900);await shot('map');await page.getByText('섬 전체').first().click();await page.waitForTimeout(700);await shot('map-whole');await page.keyboard.press('Escape');await page.waitForTimeout(500);await shot('map-closed')
  console.log(width,await page.evaluate(()=>window.review.info()))
 }
 if(!part||part==='daze'){
  // Stand on a level crossing as the train comes: thrown clear, ten dazed seconds, then well again.
  const [cx,cz]=railCrossings[0],now=await page.evaluate(()=>window.review.clock())
  let t=now+3;while(trainAt(t).speed<3||Math.hypot(railAt(trainAt(t).distance+trainFront).x-cx,railAt(trainAt(t).distance+trainFront).z-cz)>1)t+=.05
  await page.evaluate(([x,z,n])=>{window.review.skip(n);window.review.place(x,z)},[cx,cz,t-now-1.2])
  await page.waitForFunction(()=>window.review.dazed());const hit=await page.evaluate(()=>window.review.clock());await page.waitForTimeout(250);await shot('knocked');await page.waitForTimeout(1800);await shot('dazed')
  const p=await page.evaluate(()=>window.review.at());assert.ok(Math.hypot(p[0]-cx,p[2]-cz)>1,'thrown clear of the line')
  await page.waitForFunction(()=>!window.review.dazed(),undefined,{timeout:20000});const last=await page.evaluate(()=>window.review.clock())-hit;assert.ok(last>9&&last<11.5,'dazed for '+last);await shot('recovered')
 }
 if(!part||part==='ride'){
  const label=text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text)
  // Stand on the lantern platform, wait for the train, ride through the cliff to the next stop.
  const at=stops.findIndex(s=>s.id==='sparkle'),here=stopPoint(stops[at],1,-1.4)
  await page.evaluate(([x,z])=>window.review.place(x,z),[here.x,here.z]);await label('초 뒤 도착')
  const until=async(stop,left)=>{const now=await page.evaluate(()=>window.review.clock());await page.evaluate(n=>window.review.skip(n),Math.max(0,waitFor(stop,now)-left))}
  await until(at,2.5);await page.waitForTimeout(900);await shot('arriving');await label('섬 순환 열차 타기');await shot('at-platform')
  await page.click('#use');await page.waitForFunction(()=>window.review.riding());await page.waitForTimeout(700);await shot('aboard')
  await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('다음은'),undefined,{timeout:20000})
  const next=stops.findIndex(s=>s.id==='lantern'),before=await page.evaluate(()=>window.review.at())
  for(let i=0;i<5;i++){await page.waitForTimeout(3000);await shot('ride-'+i)}
  const after=await page.evaluate(()=>window.review.at());assert.ok(Math.hypot(after[0]-before[0],after[2]-before[2])>20,'the coach carries its passenger')
  await until(next,0);await label(stops[next].name+'에 내리기');await page.click('#use');await page.waitForFunction(()=>!window.review.riding());await page.waitForTimeout(600);await shot('alighted')
  const p=await page.evaluate(()=>window.review.at());assert.ok(Math.hypot(p[0]-stops[next].x,p[2]-stops[next].z)<5,'set down on the platform')
 }
 assert.deepEqual(errors,[]);await page.close();console.log(width+'x'+height+' ok')
}
const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}:{channel:process.env.BROWSER_CHANNEL,args:['--enable-gpu','--enable-unsafe-swiftshader']})
try{
 const [only,part]=process.argv.slice(2)
 await Promise.all([[1280,720],[390,844]].filter(([w])=>!only||String(w)===only).map(v=>visit(browser,...v,part)))
}finally{await browser.close();server.close()}
