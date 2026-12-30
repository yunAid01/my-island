import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {bayLeaving,busAt,roadPoint,tripLength} from '../src/world/island-bus/lane.ts'
import {busRoads} from '../src/world/island-bus/road.ts'
import {callPlace} from '../src/world/island-bus/call.ts'
import {driverPlace,standPlace} from '../src/world/island-bus/stand.ts'
// The minibuses in the real game: talk to 복슬이, ride over, ride back, walk.
// `node tools/island-bus-check.mjs 1280|390 [bridge] [look|ride|walk|call]` (`call` is for line 4); run `npm run build` first.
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
 assert.ok(busRoads()[i],'no such line')
 const b=busRoads()[i],byDriver=way=>{const d=driverPlace(i,way),s=way>0?12+3.6:b.length-15.6,p=roadPoint(b,s,way*bayLeaving(b,way)*.7);return {...p,yaw:Math.atan2(d.x-p.x,d.z-p.z)}}
 const far=(p,q)=>Math.hypot(p[0]-q.x,p[2]-q.z)
 for(const way of part==='walk'||part==='call'?[]:[-1,1]){
  const p=byDriver(way),stand=standPlace(i,way),name=way>0?'main':'isle'
  await place(0,10);await page.waitForTimeout(600);await place(p.x,p.z,p.yaw);await label('복슬 기사님');await page.waitForTimeout(700);await shot(name+'-stand')
  const c=Math.cos(stand.yaw),s=Math.sin(stand.yaw)
  await above(name+'-bay',stand.x+c*9+s*9,stand.y+6.5,stand.z-s*9+c*9,stand.x,stand.y+.8,stand.z)
  if(way>0)console.log('at a stand',await page.evaluate(()=>window.review.info()))
  if(part==='look')continue
  await page.click('#use');await page.waitForFunction(()=>window.review.riding());await page.waitForTimeout(400);await shot(name+'-boarding')
  if(b.call){
   // Half way up the slope, from the green below and from the camera of the game.
   await page.waitForFunction(()=>{const p=window.review.at();return p[1]>2.2&&p[1]<4.6},undefined,{timeout:120000});const [x,y,z]=await at();await above(name+'-slope',x+9,y+5.5,z+13,x,y,z);await shot(name+'-climb')
  }
  await page.waitForFunction(([x,z,n])=>{const p=window.review.at();return Math.hypot(p[0]-x,p[2]-z)>n},[stand.x,stand.z,b.length*(b.call?.1:.3)]);await shot(name+'-riding')
  const [x,y,z]=await at();await above(name+'-road',x+7,y+4.2,z+8,x,y+1,z)
  await page.waitForFunction(()=>!window.review.riding(),undefined,{timeout:120000});await page.waitForTimeout(500);await shot(name+'-arrived')
  assert.ok(far(await at(),standPlace(i,-way))<4,'set down beside the other stand')
  await label('복슬 기사님')
 }
 if(part==='call')for(const way of [1,-1]){
  // Called to the big station, ridden to the end, and back again as far as the station.
  const p=callPlace(b,way),name='call-'+(way>0?'main':'isle'),end=standPlace(i,-way)
  await place(0,10);await page.waitForTimeout(600);await place(p.x+way*.4,p.z+.9,p.yaw);await label('복슬 버스 부르기');await shot(name+'-sign');await page.click('#use')
  await label('버스 타기');await page.waitForTimeout(500);await shot(name+'-open');await page.click('#use');await page.waitForFunction(()=>window.review.riding())
  await page.waitForFunction(()=>!window.review.riding(),undefined,{timeout:120000});assert.ok(far(await at(),end)<4,'driven on to the end');await label('복슬 기사님');await page.click('#use')
  await label('언덕항구에서 내리기');await page.click('#use');await page.waitForFunction(()=>window.review.riding())
  await page.waitForFunction(()=>!window.review.riding(),undefined,{timeout:120000});await page.waitForTimeout(300);await shot(name+'-off')
  assert.ok(far(await at(),p)<9,'set down at the big station')
 }
 if(!part||part==='walk'){
  // Walking past the middle brings the empty bus over; it never drives into you.
  await place(b.line[30][0],b.line[30][1]);await page.waitForTimeout(400)
  const q=roadPoint(b,b.length*.72,.6);await place(q.x,q.z,q.yaw);await page.waitForTimeout(2500);await shot('walk-behind')
  const t0=Date.now();while(Date.now()-t0<9000)await page.waitForTimeout(500)
  assert.ok(far(await at(),q)<.2,'nobody is pushed by an empty bus');await shot('walk-waiting')
  const free=roadPoint(b,b.length*.72,-1.1);await place(free.x,free.z,free.yaw);await page.waitForTimeout(6000);await shot('walk-passing')
  const p=byDriver(-1);await place(p.x,p.z,p.yaw);await label('복슬 기사님')
 }
 assert.deepEqual(errors,[]);console.log('ok',width,i,part??'all',tripLength(b.length).toFixed(0)+'m',busAt(i,1,0).y.toFixed(2))
}finally{await browser.close();server.close()}
