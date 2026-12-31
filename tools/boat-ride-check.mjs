import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {boardingPlace,berthOf} from '../src/world/boats/moorings.ts'
import {watercraftSite} from '../src/world/boats/watercraft-site.ts'
import {waterparkDeck} from '../src/world/waterpark/waterpark.ts'
import {farOut,farWater} from '../src/world/boats/far-water.ts'
import {onFloor} from '../src/world/pet-home/spot.ts'
// Your own boat on the sea of 꾸익섬, in the real game: step aboard at a home
// mooring, steer, step off, come back. Run `npm run build` first.
// `node tools/boat-ride-check.mjs 1280|390 [seats, e.g. 0,4] [craft|garage|shop|far]`
// `far` (best with seat 4) holds the keys out to sea until the boat turns round by itself.
// With `garage` (VEHICLE=car|tank) it looks at the garage and wardrobe beside each home instead.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('nobody can stand at '+x+','+z);a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
at:()=>players[active].root.position.toArray(),ready:()=>!!scene.getObjectByName('island-train')&&!!newTown.ready()&&!!scene.getObjectByName('island-boats'),riding:()=>!!newTown.ready()?.ride.riding(),boat:()=>newTown.ready()?.boat(),
own(id){studio.state().watercraft={owned:['banana','motorboat','yacht'],equipped:id}},members:selectMembers,near(role){const h=plotHome(role);players[active].root.position.set(h.x,0,h.z+8)},garage:role=>lots.ready()?.spot(role),shop:()=>boats.show(),park(id){studio.state().garage=[id]},skip(n){const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},
info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})};
renderer.setAnimationLoop(frame)`
const mail='const mailRole=()=>live?role:active'
assert.ok(src.includes('renderer.setAnimationLoop(frame)')&&src.includes(mail))
const contents="import {plotHome} from './world/build/plots.ts'\nimport {selectMembers} from './world/homes/house-lots.ts'\n"+src.replace('renderer.setAnimationLoop(frame)',()=>hook).replace(mail,'const mailRole=()=>window.seat??(live?role:active)')
const {outputFiles}=await build({stdin:{contents,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only/boats',{recursive:true})
const width=Number(process.argv[2]??1280),height=width<600?844:800,seats=(process.argv[3]??'0').split(',').map(Number),part=process.argv[4],craft=part==='garage'||part==='shop'?undefined:part==='far'?'yacht':part
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
let lastShot
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600}),errors=[]
 page.setDefaultTimeout(40000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base+'/?hillHamlet=4');await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review)
 await page.waitForFunction(()=>window.review.ready(),undefined,{timeout:120000})
 await page.evaluate(()=>{const now=new Date(globalThis.islandClimate.now()+9*36e5),h=now.getUTCHours()+now.getUTCMinutes()/60;window.review.skip(((13-h+24)%24)*3600)})
 const label=text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text)
 const at=()=>page.evaluate(()=>window.review.at()),far=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
 for(const seat of seats){
  const shot=name=>page.screenshot({path:'.local-only/boats/'+width+'-'+seat+(craft?'-'+craft:'')+'-'+name+'.png'});lastShot=()=>shot('failed')
  await page.evaluate(([seat,craft])=>{window.seat=seat;if(seat>3)window.review.members('dkrc');if(craft)window.review.own(craft)},[seat,craft])
  if(part==='shop'){
   // The front harbour: a shop, a clear railing, and the way to one's own mooring.
   await page.evaluate(p=>window.review.place(p.x,p.z),{x:watercraftSite.x-3,z:waterparkDeck.front-.6});await page.waitForTimeout(3000);await shot('front-harbour')
   await page.evaluate(p=>window.review.place(p.x,p.z),watercraftSite);await label('보트 클럽');await page.keyboard.press('Space')
   await page.waitForSelector('#game.shop-open[data-shop=boats]');await page.evaluate(()=>window.review.shop());await page.waitForSelector('#watercraftShop[open]');await page.waitForTimeout(1500);await shot('shop')
   await page.click('#watercraftShop [data-launch]');await page.waitForSelector('#game.walking');const a=await at();await page.waitForTimeout(6000);await shot('walking-home')
   assert.ok(far(a,await at())>3&&await page.locator('#game.walking').count(),'on the way');console.log(seat,'walks to the mooring');await page.keyboard.press('Escape');continue
  }
  if(part==='garage'){
   if(process.env.VEHICLE)await page.evaluate(id=>window.review.park(id),process.env.VEHICLE)
   await page.evaluate(s=>window.review.near(s),seat)
   const spot=await page.waitForFunction(s=>window.review.garage(s),seat).then(h=>h.jsonValue());await page.waitForTimeout(2500)
   const stand=(u,v)=>page.evaluate(p=>window.review.place(p.x,p.z,Math.PI),onFloor(spot,u,v))
   await stand(-.2,4);await label('내 차고 열기');await page.waitForTimeout(2000);await shot('garage')
   console.log(seat,'garage at',spot.x.toFixed(1),spot.z.toFixed(1),JSON.stringify(await page.evaluate(()=>window.review.info())))
   await page.keyboard.press('Space');await page.waitForSelector('#garage[open]');await page.waitForTimeout(500);await shot('garage-open')
   assert.equal(await page.locator('#garageTitle').innerText(),'내 차고');await page.click('#garage [data-vehicle=bike]');await page.waitForTimeout(1200);await shot('riding')
   await page.keyboard.press('KeyV');await stand(2.7,1.9);await label('내 옷장 열기');await page.waitForTimeout(900);await shot('wardrobe')
   await page.keyboard.press('Space');await page.waitForSelector('#tailorMenu[open]');await page.waitForTimeout(700);await shot('wardrobe-open');await page.keyboard.press('Escape')
   continue
  }
  const home=boardingPlace(seat)
  await page.evaluate(p=>window.review.place(p.x,p.z,p.yaw),home);await label('타기');await page.waitForTimeout(2500);await shot('moored')
  console.log(seat,'moored',JSON.stringify(await page.evaluate(()=>({...window.review.info(),boat:window.review.boat(),use:document.querySelector('#use').textContent}))))
  await page.keyboard.press('Space');await page.waitForFunction(()=>window.review.boat()?.on);await page.waitForTimeout(1200);await shot('aboard')
  assert.ok((await at())[1]<0,'sits in a boat on the sea')
  await label('내 선착장에 내리기')
  if(part==='far'){
   const out=async()=>{const p=await at();return farOut(p[0],p[2]).out};let most=-99,last=-99,home=false
   await page.keyboard.down('ArrowUp')
   for(let i=0;i<300&&!home;i++){
    // The channel under the hill leans east; after it, straight north.
    const [x,,z]=await at(),east=z>-222&&x<20+Math.min(40,Math.max(0,-172-z))*.3
    await page.keyboard[east?'down':'up']('ArrowRight');await page.waitForTimeout(250);last=await out();if(last>most)most=last
    if(i%40===0)console.log('at',x.toFixed(1),z.toFixed(1),last.toFixed(1))
    if(most>farWater.turn&&last<most-1.5){await shot('far-turning');home=true}
   }
   await shot(home?'far-turned':'far-failed');console.log(seat,'furthest',most.toFixed(1),'now',last.toFixed(1),(await at()).map(n=>n.toFixed(1)).join(' '))
   assert.ok(home&&most<farWater.end,'comes back by itself');await page.waitForTimeout(2500);await shot('far-home');await page.keyboard.up('ArrowUp');continue
  }
  // Straight out to sea, then a turn.
  const yaw=berthOf(seat,'raft').yaw,keys=[...(Math.sin(yaw)>.38?['ArrowRight']:Math.sin(yaw)<-.38?['ArrowLeft']:[]),...(Math.cos(yaw)>.38?['ArrowDown']:Math.cos(yaw)<-.38?['ArrowUp']:[])]
  const from=await at();for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(craft&&craft!=='banana'?5000:9000);await shot('sailing')
  const out=await at();console.log(seat,'sailed',far(from,out).toFixed(1),'m');assert.ok(far(from,out)>6,'the boat moves')
  for(const k of keys)await page.keyboard.up(k);await page.waitForTimeout(1500);await shot('at-sea')
  console.log(seat,'at sea',JSON.stringify(await page.evaluate(()=>({...window.review.info(),use:document.querySelector('#use').textContent}))))
  // Back until the shore can be reached.
  const back={ArrowRight:'ArrowLeft',ArrowLeft:'ArrowRight',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'}
  for(const k of keys)await page.keyboard.down(back[k]);await page.waitForFunction(()=>/에 내리기/.test(document.querySelector('#use').textContent),undefined,{timeout:60000}).finally(async()=>{for(const k of keys)await page.keyboard.up(back[k])})
  await page.keyboard.press('Space');await page.waitForFunction(()=>!window.review.riding());await page.waitForTimeout(900);await shot('ashore')
  console.log(seat,'ashore',(await at()).map(n=>n.toFixed(1)).join(' '),JSON.stringify(await page.evaluate(()=>window.review.boat())))
 }
 assert.deepEqual(errors,[])
}catch(e){await lastShot?.();throw e}finally{await browser.close();server.close()}
