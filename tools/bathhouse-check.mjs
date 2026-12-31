import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {bathBenchSeats,bathSeats} from '../src/world/bathhouse/site.ts'
import {warmSpots} from '../src/world/bathhouse/room.ts'
import {townDoor} from '../src/world/plaza/new-town.ts'
// Takes the water, dries off, then goes through the warm rooms of 꾸익 온천.
// `node tools/bathhouse-check.mjs 1280` or `390`, after `npm run build`.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},
stand(x,z){players[active].root.position.set(x,0,z)},spot(){const p=players[active].root.position;return [p.x,p.z]},home:()=>studio.state(),ready:()=>!!home.getObjectByName('bath-garden')&&!!home.getObjectByName('town-sauna'),
gown(){const g=players[active].root.getObjectByName('bath-gown');return !!g?.visible&&!!players[active].root.userData.gown?.kind&&players[active].root.userData.gown.kind},lying:()=>players[active].root.getObjectByName('portrait-body').rotation.x,calls:()=>renderer.info.render.calls};
islandHud();`
assert.ok(src.includes('\nislandHud();'))
const {outputFiles}=await build({stdin:{contents:src.replace('\nislandHud();',()=>'\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const out=process.env.CHECK_DIR??'.local-only';await mkdir(out,{recursive:true})
const width=Number(process.argv[2]??1280),errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width,height:width<500?844:800}});page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 const base='http://127.0.0.1:'+server.address().port
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 await page.waitForFunction(()=>window.review?.ready(),null,{timeout:90000})
 const label=text=>page.waitForFunction(t=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(t)},text,{timeout:30000})
 const shot=name=>page.screenshot({path:`${out}/bath-${name}-${width}.png`})
 const seat=bathSeats[2]
 await page.evaluate(([x,z])=>window.review.place(x,z),[seat.out.x,seat.out.z])
 await label('탕에 들어가기');await page.keyboard.press('Space');await label('탕에서 나오기')
 await page.waitForFunction(()=>window.review.gown()==='towel');await page.waitForTimeout(1500);await shot('water')
 await page.keyboard.press('Space');await page.waitForFunction(()=>!window.review.gown())
 const [x,z]=await page.evaluate(()=>window.review.spot());assert.ok(bathSeats.some(s=>Math.hypot(x-s.out.x,z-s.out.z)<.3),'back on dry land')
 // Shins in the foot bath by the road, in one's own clothes.
 const warm=bathBenchSeats.at(-2);await page.evaluate(([x,z])=>window.review.place(x,z),[warm.out.x,warm.out.z]);await label('앉아서 쉬기');await page.keyboard.press('Space');await label('일어나기')
 await page.waitForTimeout(1500);assert.ok(!await page.evaluate(()=>window.review.gown()));await shot('feet');await page.keyboard.press('Space');await page.waitForTimeout(200)
 const door=townDoor('sauna');await page.evaluate(([x,z])=>window.review.place(x,z),[door.x,door.z+.4]);await label('찜질방 들어가기');await page.waitForTimeout(700);await shot('door')
 await page.keyboard.press('Space');await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='sauna')
 await page.waitForFunction(()=>window.review.gown()==='robe');await shot('room')
 const before=await page.evaluate(()=>window.review.home().miles)
 for(const [i,name] of [[1,'kiln'],[4,'ice'],[7,'salt'],[9,'rest']]){
  const s=warmSpots[i];await page.evaluate(([x,z])=>window.review.stand(x,z),[s.x+.3,s.z+.35]);await page.waitForTimeout(150);await page.keyboard.press('Space')
  await page.waitForFunction(([x,z])=>{const p=window.review.spot();return Math.hypot(p[0]-x,p[1]-z)<.02},[s.x,s.z]);await label('일어나기')
  if(s.pose==='lie')await page.waitForFunction(()=>window.review.lying()<-.9)
  await page.waitForTimeout(2300);await shot(name);await page.keyboard.press('Space');await page.waitForTimeout(150)
 }
 await page.evaluate(()=>window.review.stand(1.8,-3));await label('맥반석 계란 먹기');await page.keyboard.press('Space');await page.waitForTimeout(1000);await shot('egg')
 assert.equal(await page.evaluate(()=>window.review.home().miles),before-4)
 await page.evaluate(()=>window.review.stand(0,5.55));await label('밖으로 나가기');await page.keyboard.press('Space')
 await page.waitForFunction(()=>!document.getElementById('game').dataset.shop&&!window.review.gown())
 assert.deepEqual(errors,[]);console.log('PASS bath house at '+width)
}finally{console.log(errors);await browser.close();server.close()}
