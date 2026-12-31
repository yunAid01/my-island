import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {courseBy} from '../src/world/island-bus/lines/course.ts'
import {ticketSpot} from '../src/world/island-bus/lines/depot.ts'
import {lines,routes} from '../src/world/island-bus/lines/plan.ts'
import {bayDoor,stopName,stopPosts} from '../src/world/island-bus/lines/stops.ts'
// The buses in the real game: talk to 복슬이, pick a stop, ride there, call a bus back.
// `node tools/island-bus-check.mjs 1280|390 [route 0-6] [look|ride|call]`; run `npm run build` first.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train')&&scene.getObjectByName('island-buses')?.children.length>=12,dazed:()=>!!newTown.ready()?.ride.daze.on(),riding:()=>!!newTown.ready()?.ride.riding(),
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
 const place=(x,z,yaw)=>page.evaluate(v=>window.review.place(...v),[x,z,yaw]),at=()=>page.evaluate(()=>window.review.at())
 const label=text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text)
 const plan=routes[i],line=lines[plan.line],course=courseBy(i*2),door=bayDoor(plan.line),far=(p,q)=>Math.hypot(p[0]-q.x,p[2]-q.z)
 const pick=async(id,name)=>{await page.click('#use');await page.waitForSelector('#busChoice[open]');await shot(name);await page.click(`#busChoice button[data-stop="${id}"]`)}
 const ridden=()=>page.waitForFunction(()=>!window.review.riding(),undefined,{timeout:400000})
 const last={x:course.at.at(-3),z:course.at.at(-1)}
 await place(0,10);await page.waitForTimeout(600)
 if(!part||part==='look'){await place(ticketSpot.x,ticketSpot.z,Math.PI);await label('버스 노선 보기');await page.waitForTimeout(700);await shot('counter');await page.click('#use');await page.waitForSelector('#busChoice[open]');await shot('all-lines');await page.click('#busChoice .later')}
 if(part!=='call'){
  await place(door.x,door.z,door.yaw+Math.PI/2);await label(line.num+'번');await page.waitForTimeout(700);await shot('stand');console.log('at a stand',await page.evaluate(()=>window.review.info()))
 }
 if(!part||part==='ride'){
  await pick(plan.end,'choice');await page.waitForFunction(()=>window.review.riding());await page.waitForTimeout(400);await shot('boarding')
  for(const h of course.halts.slice(1,-1)){await page.waitForFunction(([x,z])=>{const p=window.review.at();return Math.hypot(p[0]-x,p[2]-z)<7},[course.at[h.d*6],course.at[h.d*6+2]],{timeout:300000});await shot('by-'+h.id);const [x,y,z]=await at();await above('road-'+h.id,x+7,y+4.2,z+8,x,y+1,z)}
  await ridden();await page.waitForTimeout(500);await shot('arrived');assert.ok(far(await at(),last)<4,'set down at the last stop')
 }
 if(!part||part==='call'){
  const post=stopPosts().find(p=>p.id===plan.end&&p.lines.includes(plan.line));await place(0,10);await page.waitForTimeout(600);for(const k of [0,1,2,3]){const a=post.yaw+k*Math.PI/2;if(await place(post.x+Math.sin(a)*.9,post.z+Math.cos(a)*.9,a+Math.PI).then(()=>true,()=>false))break};await label('복슬 버스 부르기')
  await pick(line.base,'call');await label('번 타기');await page.waitForTimeout(500);await shot('called');await page.click('#use');await page.waitForFunction(()=>window.review.riding());await ridden();await page.waitForTimeout(400);await shot('home')
  assert.ok(far(await at(),door)<1.5,'set down at '+stopName(line.base))
 }
 assert.deepEqual(errors,[]);console.log('ok',width,line.num,plan.end,part??'all')
}catch(e){console.log(await browser.contexts()[0]?.pages()[0]?.evaluate(()=>[document.querySelector('#use')?.textContent,window.review.at()].join(' ')));await browser.contexts()[0]?.pages()[0]?.screenshot({path:'.local-only/bus/failed.png'});throw e}finally{await browser.close();server.close()}
