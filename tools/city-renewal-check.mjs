import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {openBoard,payFare,pickLine,needsLine} from './travel-pass.mjs'
import {pinMenu} from './pinned-menu.mjs'
import {cityRamps} from '../src/world/city/city-rides.ts'
needsLine('city')

// The real game, from the island station to the city and home again: every kind
// of vehicle, one of each job, the barber's chair and both fares. Buttons and
// keys are the player's own; only long walks between places are skipped.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const peek={name:'peek',setup(b){b.onLoad({filter:/render\/city-tour\.ts$/},async a=>({loader:'ts',contents:(await readFile(a.path,'utf8')).replace(' return {enter,',` (window as any).cityPeek={world:()=>world,point:()=>point,to(x:number,z:number,yaw?:number){const c=world!.play.car();point={x,z};if(c)Object.assign(c,{x,z,y:0,speed:0,vx:0,vz:0,w:0,rise:0,air:false,...(yaw===undefined?{}:{yaw})})}}\n return {enter,`)}))}}
const hook='window.review={stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})};renderer.setAnimationLoop(frame)'
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm',plugins:[peek]})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true});let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const phone=width===390,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:phone}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID/i.test(m.text()))errors.push(m.text())})
  // Noon in Seoul first, so pictures do not depend on when the check runs.
  await page.addInitScript(()=>{const real=Date.now,noon=Date.UTC(2026,5,1,3);let at=noon-real();Date.now=()=>real()+at;window.night=()=>{at+=11*36e5}})
  await page.goto(url);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:333})))
  await page.fill('#pass','qa-city');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#graphicsQuality');await page.selectOption('#qualityMode',phone?'low':'standard');await page.keyboard.press('Escape')
  await page.keyboard.press('KeyM');await page.locator('[data-walk="station"]').click()
  await page.waitForSelector('#use:has-text("언덕항구 들어가기")',{timeout:150000})
  const miles=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')).miles),before=await miles()
  const shot=name=>page.screenshot({path:`.local-only/city-renewal-${name}-${width}.png`}),rest=ms=>page.waitForTimeout(ms)
  await rest(1500);await shot('station');console.log(width,'station',JSON.stringify(await page.evaluate(()=>window.review.stats())))
  await openBoard(page);await pickLine(page,'city');await page.waitForSelector('#fareTalk [data-fare-pay]',{timeout:60000});assert.match(await page.locator('#fareTalk').textContent(),/50/)
  await payFare(page);await page.locator('[data-city-skip]').click();await page.waitForSelector('.city-play-tools:visible',{timeout:30000})
  assert.equal(await miles(),before-50)
  const act=async(id,key)=>phone?page.locator(`[data-city-${id}]`).tap({timeout:8000}):page.keyboard.press(key)
  const to=(x,z,yaw)=>page.evaluate(([x,z,yaw])=>window.cityPeek.to(x,z,yaw),[x,z,yaw??undefined])
  const tools=q=>page.waitForSelector('.city-play-tools'+q,{timeout:30000})
  // Nothing in the HUD may cover something else, leave the screen or be too small to touch.
  async function tidy(when){
   const bad=await page.evaluate(()=>{
    const seen=[...document.querySelectorAll('#futureCity :is(button,output,.city-play-tools,.citypad,.citytalk,.cityhint,[data-medals],.city-play-note)')].filter(e=>e.checkVisibility()).map(e=>({n:e.className||e.textContent.slice(0,12),b:e.tagName==='BUTTON',r:e.getBoundingClientRect()}))
    const out=[]
    seen.forEach(({n,b,r},i)=>{if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||b&&r.height<43)out.push(n+' off '+JSON.stringify(r));for(const o of seen.slice(i+1))if(r.left<o.r.right-1&&o.r.left<r.right-1&&r.top<o.r.bottom-1&&o.r.top<r.bottom-1)!(n==='city-play-tools')&&out.push(n+' × '+o.n)})
    return out
   });assert.deepEqual(bad,[],when)
  }
  await rest(900);await shot('arrival');await tidy('arrival')
  // Rental lot: walk up to the sports car, drive off with the real stick or keys.
  await to(-17.7,-26.6);await rest(700);assert.match(await page.locator('[data-city-car]').textContent(),/스포츠카 타기/);await shot('lot');await tidy('lot')
  await act('car','KeyF');await tools('[data-riding="sports"][data-stars="0"]')
  const at=()=>page.evaluate(()=>({...window.cityPeek.point()})),start=await at()
  const push=async(dx,dy,ms)=>{
   if(!phone){const k=[dx>0&&'KeyD',dx<0&&'KeyA',dy>0&&'KeyS',dy<0&&'KeyW'].filter(Boolean);for(const c of k)await page.keyboard.down(c);await rest(ms);for(const c of k)await page.keyboard.up(c);return}
   const b=await page.locator('.citypad').boundingBox(),cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+dx*45,y:b.y+b.height/2+dy*45}]});await rest(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  await push(0,1,1800);assert.ok((await at()).z>start.z+1.5,'drives out of the bay')
  // Star run and a jump.
  await act('job','KeyJ');await tools('[data-job="coins"]')
  const ramp=cityRamps[0];await to(ramp.x-9,ramp.z,ramp.yaw)
  const high=page.evaluate(()=>new Promise(ok=>{let top=0;const until=performance.now()+9000;(function look(){const y=window.cityPeek.world().play.car()?.y??0;top=Math.max(top,y);if(performance.now()>until||top>1&&y<.05)ok(top);else requestAnimationFrame(look)})()}))
  await push(1,0,4500);assert.ok(await high>1,'jumps off the ramp');await rest(300);await shot('coins');await tidy('coins')
  await act('job','KeyJ');await tools('[data-job=""]')
  // Every other vehicle: get in, do its job by visiting each target in turn.
  const finish=async()=>{for(let i=0;i<60;i++){
   const t=await page.evaluate(()=>{const t=window.cityPeek.world().play.jobs.target(window.cityPeek.point());return t&&{kind:t.kind,x:t.x,z:t.z}})
   if(!t)return
   if(t.kind==='smoke'){await to(t.x+(t.x>0?-6:6),t.z>19?17:t.z,t.x>0?Math.PI/2:-Math.PI/2);for(let k=0;k<4&&await page.locator('[data-city-bonk]').isVisible();k++){await act('bonk','KeyH');await rest(500);if(k===1&&i===0){await shot('hose');await tidy('hose')}}}
   else await to(t.x,t.z+(t.kind==='robot'?1:0));await rest(500)
  }}
  for(const [id,x,z,job] of [['moto',-31.8,-16.6,'delivery'],['fire',17.2,-26.6,'fire'],['ambulance',27.6,-25.6,'rescue'],['police',15.2,-26.9,'tag']]){
   await act('car','KeyF');await tools('[data-riding=""]')
   await to(x,z);await page.waitForFunction(id=>window.cityPeek.world().play.nearCar(window.cityPeek.point())?.id===id,id,{timeout:10000});await rest(350)
   await act('car','KeyF');await tools(`[data-riding="${id}"]`);await act('job','KeyJ');await tools(`[data-job="${job}"]`)
   if(job==='tag'){await to(0,-20,Math.PI/2);await rest(900)}else await rest(500)
   await shot(job);await tidy(job);await finish();await tools('[data-job=""]:not([data-result="0"])')
   console.log(width,id,job,await page.locator('.city-play-note').textContent())
  }
  // The barber: sit down, try, confirm; the cut is worn at once and remembered.
  await act('car','KeyF');await tools('[data-riding=""]');await to(-8.8,-1.7);await rest(800)
  assert.match(await page.locator('[data-city-talk]').textContent(),/머리 하기/);await shot('barber');await tidy('barber')
  await act('talk','KeyE');const salon=page.locator('#barberSalon[open]');await salon.waitFor()
  await salon.locator('[data-pick="bob"]').click();await salon.locator('[data-pick="blossom"]').click();await rest(500);await shot('salon')
  const fits=await salon.evaluate(d=>({x:d.scrollWidth-d.clientWidth,apply:d.querySelector('[data-choose-avatar]').getBoundingClientRect().bottom<=innerHeight}));assert.ok(fits.x<=1&&fits.apply,'the salon fits the screen')
  await salon.locator('[data-choose-avatar]').click();await page.waitForSelector('#barberSalon[open]',{state:'detached',timeout:10000})
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.hair.v1.0'))),{default:'bob-blossom'})
  await rest(700);await shot('haircut');await tidy('haircut')
  await page.evaluate(()=>window.night());await to(-6,-22.6);await rest(1800);await shot('night');await to(26,-22.7);await rest(1500);await shot('night-hospital')
  console.log(width,'city',JSON.stringify(await page.evaluate(()=>window.review.stats())))
  await page.click('[data-city-return]');await payFare(page);await page.click('[data-city-skip]');await page.waitForSelector('#futureCity',{state:'hidden',timeout:30000})
  assert.equal(await miles(),before-100)
  // Home again at the terminal's own door, by night this time.
  await page.waitForSelector('#use:has-text("언덕항구 들어가기")',{timeout:30000});assert.deepEqual(errors,[])
  await rest(1500);await shot('home');await page.close()
  console.log('PASS city renewal',width,height)
 }
}finally{await browser?.close();server.close()}
