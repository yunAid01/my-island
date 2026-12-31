import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {callAt,shipAt} from '../src/world/cruise/timetable.ts'
import {interior} from '../src/world/shops/shop-interiors.ts'
import {waitingAt} from '../src/world/cruise/ports.ts'
// The ships round the island in the real game: choose at 언덕항구, wait on the
// pier, sail, get off at 리스항구, wait there and sail home. Run `npm run build` first.
// `node tools/cruise-check.mjs 1280|390`
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
stand(x,z){players[active].root.position.set(x,0,z)},at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train')&&!!scene.getObjectByName('island-cruise'),dazed:()=>!!newTown.ready()?.ride.daze.on(),riding:()=>!!newTown.ready()?.ride.riding(),deck:()=>newTown.ready()?.deck(),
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
await mkdir('.local-only/cruise',{recursive:true})
setWestStationLayout(true)
const width=Number(process.argv[2]??1280),height=width<600?844:800
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
let lastShot
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600}),errors=[]
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review)
 await page.waitForFunction(()=>window.review.ready(),undefined,{timeout:120000})
 // By day, unless NIGHT is set.
 if(!process.env.NIGHT)await page.evaluate(()=>{const now=new Date(globalThis.islandClimate.now()+9*36e5),h=now.getUTCHours()+now.getUTCMinutes()/60;window.review.skip(((13-h+24)%24)*3600)})
 await page.waitForTimeout(1500)
 const file=name=>'.local-only/cruise/'+name+'-'+width+'.png',shot=name=>page.screenshot({path:file(name)})
 lastShot=()=>shot('failed')
 const label=text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text)
 const at=()=>page.evaluate(()=>window.review.at()),clock=()=>page.evaluate(()=>window.review.clock()),pos=([x,y,z])=>({x,y,z})
 // Jump on the shared clock until `left` seconds before something happens.
 const skipTo=async(find,left)=>{const now=await clock();let n=0;while(!find(now+n+left))n+=.25;await page.evaluate(n=>window.review.skip(n),n);await page.waitForTimeout(900)}
 const riding=()=>page.waitForFunction(()=>window.review.riding())
 const door={x:-44.4,z:-100}
 await page.evaluate(p=>window.review.place(p.x,p.z,-Math.PI/2),door);await label('언덕항구 들어가기');await page.waitForTimeout(600);await shot('door')
 console.log('at the harbour',JSON.stringify(await page.evaluate(()=>window.review.info())))
 await skipTo(t=>callAt('hill',t).wait>30&&callAt('hill',t-1).wait===0,0)
 // The doors swing open, one walks in, and the hall appears.
 const inHall=()=>page.waitForSelector('#game.shop-open[data-shop=harbour]')
 const front=async id=>{const s=interior('harbour').stands.find(s=>s.id===id);await page.evaluate(([x,z])=>window.review.stand(x,z),[s.x,s.z+s.d+.6]);await label(s.label);await page.waitForTimeout(900)}
 await page.click('#use');await page.waitForTimeout(850);await shot('doors-open');await inHall();await page.waitForTimeout(700);await shot('hall')
 await front('park');await shot('hall-gate');await front('model');await front('map')
 await page.click('#shopExit');await label('언덕항구 들어가기');await page.click('#use');await inHall()
 await front('keeper');await page.click('#use');await page.waitForSelector('#stationChoice[open]');await page.waitForTimeout(600)
 assert.match(await page.locator('[data-line=lap]').textContent(),/초 뒤 도착/);await shot('choice')
 await page.click('#stationChoice .later');await front('lap')
 await page.click('#use');await riding();await label('그만 기다리기');await page.waitForTimeout(900);await shot('waiting')
 assert.equal(waitingAt(pos(await at())),'hill')
 // Up from the bench and along the pier, then aboard over the gangway by oneself.
 const deck=()=>page.evaluate(()=>window.review.deck()),hold=async(key,ms)=>{await page.keyboard.down(key);await page.waitForTimeout(ms);await page.keyboard.up(key)}
 const sat=await at();await hold('ArrowLeft',2500);await page.waitForTimeout(300);const stood=await at();console.log('walked on the pier',sat,stood);assert.ok(Math.hypot(stood[0]-sat[0],stood[2]-sat[2])>1.5);assert.deepEqual(await deck(),[0,0,0,-1]);await shot('pier-walk')
 await skipTo(t=>callAt('hill',t).wait===0,3);await shot('coming')
 await page.waitForFunction(()=>window.review.at()[2]<-162.6);await shot('gangway')
 await label('언덕항구에 내리기');await shot('aboard')
 await page.waitForTimeout(3500);await shot('inside');await skipTo(t=>callAt('hill',t).wait>0,1);await label('다음은 리스항구');await page.waitForTimeout(4500);await shot('leaving')
 await skipTo(t=>[0,1].some(i=>{const s=shipAt(i,t);return s.next==='front'&&s.port===undefined&&s.left<75&&s.left>70}),0);await page.waitForTimeout(700);await shot('sailing')
 console.log('at sea',JSON.stringify(await page.evaluate(()=>window.review.info())))
 // Round the deck: the place on board stays put while the ship moves on.
 const p0=await deck();for(const [key,ms] of [['ArrowRight',1500],['ArrowUp',1500],['ArrowLeft',2500]]){await hold(key,ms);await page.waitForTimeout(500);await shot('deck-'+key);console.log(key,await deck())}
 const p1=await deck(),w1=await at();await page.waitForTimeout(1500);const p2=await deck(),w2=await at();assert.ok(p1&&Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>.3);assert.deepEqual(p2,p1,'nobody slides');assert.ok(Math.hypot(w2[0]-w1[0],w2[2]-w1[2])>3,'the ship sails')
 // From outside: by button and by key, all the way round by dragging, and back.
 const view=()=>page.locator('#cruiseView').textContent(),drag=async(dx,dy)=>{await page.mouse.move(width/2,height*.4);await page.mouse.down();await page.mouse.move(width/2+dx/2,height*.4+dy/2);await page.mouse.move(width/2+dx,height*.4+dy);await page.mouse.up();await page.waitForTimeout(700)}
 assert.match(await view(),/배 밖에서 보기/);await page.click('#cruiseView');await page.waitForTimeout(3500);assert.match(await view(),/우리 섬 바라보기/);await shot('outside')
 console.log('from outside',JSON.stringify(await page.evaluate(()=>window.review.info())))
 await drag(-190,0);await shot('outside-left');await drag(190,0);await drag(190,-60);await shot('outside-right');await page.keyboard.press('r')
 await page.keyboard.press('v');await page.waitForTimeout(2500);assert.match(await view(),/배 밖에서 보기/);await shot('inside-again');assert.ok(await page.evaluate(()=>window.review.riding()))
 await page.keyboard.press('v')
 await skipTo(t=>callAt('front',t).wait===0,1);await label('리스항구에 내리기');await page.waitForTimeout(2500);await shot('front');console.log('outside at the front harbour',JSON.stringify(await page.evaluate(()=>window.review.info())))
 await page.click('#use');await page.waitForFunction(()=>!window.review.riding());await page.waitForTimeout(700);await shot('ashore');assert.ok(await page.locator('#cruiseView').isHidden())
 let p=await at();assert.ok(Math.hypot(p[0],p[2]-141)<2,'set down on the pier')
 await skipTo(t=>callAt('front',t).wait>20,0);await label('유람선 기다리기');await page.waitForTimeout(500);await shot('pier');await page.click('#use');await riding();await page.waitForTimeout(1500);await shot('waiting-front');assert.equal(waitingAt(pos(await at())),'front')
 await hold('ArrowUp',300);await hold('ArrowRight',1800);await page.waitForTimeout(500);console.log('on foot at the front',await at());assert.deepEqual(await deck(),[0,0,0,-1]);await shot('front-walk')
 // Changing one's mind sets one back on the pier.
 await label('그만 기다리기');await page.click('#use');await page.waitForFunction(()=>!window.review.riding());await label('유람선 기다리기');await page.click('#use');await riding()
 await skipTo(t=>callAt('front',t).wait===0,3);await shot('front-coming');await page.waitForFunction(()=>window.review.at()[1]>.3);await shot('ladder');await label('리스항구에 내리기');await page.waitForTimeout(900)
 await skipTo(t=>callAt('front',t).wait>0,1);await label('다음은 언덕항구');await page.waitForTimeout(5000);await shot('home-leg');await skipTo(t=>[0,1].some(i=>{const s=shipAt(i,t);return s.next==='hill'&&s.port===undefined&&s.left<45&&s.left>40}),0);await page.waitForTimeout(2500);await shot('outside-east');console.log('outside on the east side',JSON.stringify(await page.evaluate(()=>window.review.info())))
 await skipTo(t=>callAt('hill',t).wait===0,1);await label('언덕항구에 내리기');await page.waitForTimeout(2500);await shot('outside-hill');await page.click('#use');await page.waitForFunction(()=>!window.review.riding());await page.waitForTimeout(600)
 p=await at();assert.ok(Math.hypot(p[0]-door.x,p[2]-door.z)<3,'back at the doors');await label('언덕항구 들어가기')
 assert.deepEqual(errors,[]);console.log('PASS '+width+' round the island with a stop at 리스항구')
}catch(e){await lastShot?.();throw e}finally{await browser.close();server.close()}
