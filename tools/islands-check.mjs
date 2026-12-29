// Ride from 꾸익역 to one far island through the real server handlers, step off, walk, look from above, ride back.
// Use: npm run build && node tools/islands-check.mjs dankook 390 (island, width)
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {pickLine,needsLine} from './travel-pass.mjs'
import game from '../api/game.js'
import islands from '../api/islands.js'
const [id='dankook',wide='1280']=process.argv.slice(2),width=Number(wide),phone=width<600
needsLine(id)
process.env.ISLAND_PASS='local-check-password'
await mkdir('.local-only',{recursive:true})
const page0=await readFile('dist/index.html')
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost')
 res.status=n=>{res.statusCode=n;return res}
 req.query=Object.fromEntries(url.searchParams)
 if(url.pathname==='/api/islands')return islands(req,res)
 if(url.pathname==='/api/game'){req.body='';for await(const c of req)req.body+=c;return game(req,res)}
 if(url.pathname==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(page0)
 res.status(404).end()
}).listen(0)
await new Promise(ok=>server.once('listening',ok))
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
try{
 const page=await browser.newPage({viewport:{width,height:phone?844:720},hasTouch:phone,isMobile:phone}),errors=[],began=Date.now(),shot=n=>console.log(id,n,((Date.now()-began)/1000).toFixed(0)+' s')??page.screenshot({path:`.local-only/trip-${id}-${n}-${width}.png`})
 page.setDefaultTimeout(150000);page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://localhost:'+server.address().port)
 await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible');assert.equal(await page.evaluate(()=>document.body.dataset.visit),undefined,'the ticket leaves the page')
 await page.keyboard.press('KeyM');await page.click('#isleMap [data-walk=station]')
 await page.waitForSelector('#use:has-text("꾸버랜드행 기차 타기")');await page.click('#use');await page.waitForSelector('#stationChoice[open]');await page.waitForTimeout(400);await shot('board')
 // A dropped connection offers another try, and the second try arrives.
 await page.route('**/api/islands**part=1**',r=>r.abort(),{times:1})
 await pickLine(page,id);await page.waitForTimeout(1500);await shot('ride');await page.click('[data-trip-retry]');await page.click('[data-trip-skip]')
 await page.waitForSelector('#islandTrip .wait',{state:'hidden'});const isle=page.frames().find(f=>f!==page.mainFrame())
 await page.waitForTimeout(2500);await shot('arrive');await isle.click('#explore .skip');assert.doesNotMatch(await page.textContent('#islandTrip b'),/열차|출발/,'the bar names the island after arrival');await page.waitForTimeout(1500);await shot('platform')
 const seen=await page.evaluate(()=>{const top=document.querySelector('#islandTrip .top').getBoundingClientRect(),view=document.querySelector('#islandTrip iframe').getBoundingClientRect();return {wide:view.width===innerWidth,tall:Math.abs(top.height+view.height-innerHeight)<2,under:view.top>=top.bottom-1,fits:[...document.querySelectorAll('#islandTrip .top *')].every(e=>e.getBoundingClientRect().right<=innerWidth)}})
 assert.deepEqual(seen,{wide:true,tall:true,under:true,fits:true},'the island fills the screen below its bar')
 // A flat picture means nothing was drawn: a real one does not compress this far.
 const picture=await page.locator('#islandTrip iframe').screenshot();assert.ok(picture.length>60000,'the island is really drawn: '+picture.length)
 const info=await isle.evaluate(()=>{const w=window.campus||window.park||window.city;return {calls:w.info.render.calls,triangles:w.info.render.triangles,textures:w.info.memory.textures}});console.log(id,width,JSON.stringify(info))
 if(phone)assert.ok(info.calls<1250&&info.triangles<1300000,'light enough for a phone (docs/pilots/far-islands.md)')
 const at=()=>isle.evaluate(()=>{const {x,y,z}=(window.campus||window.park||window.city).walk.me.at;return [x,y,z]}),before=await at(),far=p=>Math.hypot(p[0]-before[0],p[2]-before[2]),drawn=()=>isle.evaluate(()=>(window.campus||window.park||window.city).info.render.frame),frame=await drawn(),began5=Date.now()
 // A cloud machine without a graphics card draws a frame or two a second, and a step covers a frame: hold on until the player got somewhere.
 const stride=async()=>{await page.waitForTimeout(5000);while(far(await at())<=1.5&&Date.now()-began5<30000)await page.waitForTimeout(500)}
 if(phone){const pad=await isle.locator('#stick').boundingBox();await page.mouse.move(pad.x+pad.width/2,pad.y+8);await page.mouse.down();await stride();await page.mouse.up()}
 else{await page.locator('#islandTrip iframe').focus();await page.keyboard.down('KeyW');await stride();await page.keyboard.up('KeyW')}
 const after=await at();console.log(id,'walked',far(after).toFixed(1),'m in',((Date.now()-began5)/1000).toFixed(1),'s, draws',await drawn()-frame);assert.ok(far(after)>1.5,'the player really walks: '+before+' > '+after);await shot('walk')
 // Go and meet the first person on the list: they turn up, talk, and say goodbye. They stroll, so stand on whichever side has open ground.
 await isle.evaluate(()=>{const {walk}=window.campus||window.park||window.city,p=walk.people.all[0],at={...(p.at??p)};for(let i=0;i<8;i++){walk.start({x:at.x+Math.sin(i*.785)*2,y:0,z:at.z+Math.cos(i*.785)*2});if(Math.hypot(walk.me.at.x-at.x,walk.me.at.z-at.z)<2.6)break}})
 await isle.waitForSelector('[data-talk]',{timeout:30000});await isle.click('[data-talk]');await isle.waitForSelector('#explore .chat p:not(:empty)');await page.waitForTimeout(1500);await shot('talk')
 for(let i=0;i<4&&await isle.isVisible('#explore .chat');i++)await isle.click('[data-next]')
 assert.equal(await isle.isVisible('#explore .chat'),false,'the talk ends')
 // The basics of 꾸익섬 work here too: the toy hammer, and a toy from the play menu.
 await isle.evaluate(()=>{const {walk}=window.campus||window.park||window.city,p=walk.people.all[0];Object.assign(walk.me.at,{x:p.at.x+1.2,y:p.at.y,z:p.at.z})});await isle.waitForSelector('[data-hammer]:visible');await isle.evaluate(()=>document.querySelector('[data-hammer]').click())
 await isle.waitForSelector('#dizzy:visible');await shot('hammer')
 await isle.waitForFunction(()=>!(window.campus||window.park||window.city).walk.people.all[0].hit);await isle.click('[data-play]');await shot('play');await isle.click('[data-toy=bubbles]');await isle.waitForSelector('[data-play]:has-text("그만 놀기")');await isle.click('[data-play]')
 await isle.click('#walk');await page.waitForTimeout(1500);await shot('sky');assert.equal(await isle.evaluate(()=>document.body.classList.contains('exploring')),false)
 await isle.click('#walk');await page.waitForTimeout(1500);assert.equal(await isle.evaluate(()=>document.body.classList.contains('exploring')),true)
 if(phone)await page.click('[data-trip-home]')
 else{
  // Escape first closes the notebook, and only then means going home.
  await isle.waitForSelector('[data-book]:visible');await isle.focus('#walk');await page.keyboard.press('KeyB');await isle.waitForSelector('#explore .sheet')
  await page.keyboard.press('Escape');await isle.waitForSelector('#explore .sheet',{state:'detached'});assert.equal(await page.locator('#islandTrip iframe').count(),1,'closing the notebook stays on the island')
  await isle.focus('#walk')
  // The office sheet (업무 모드) covers the island, which stops drawing until it is put away.
  await page.keyboard.press('`');await page.waitForSelector('#office[open]');await page.waitForTimeout(1500);const still=await drawn();await page.waitForTimeout(2500);assert.equal(await drawn(),still,'a covered island rests')
  await page.getByText('문서 닫기').click();await page.waitForTimeout(3000);assert.ok(await drawn()>still,'and wakes again');await isle.focus('#walk')
  await page.keyboard.press('Escape')
 }
 await page.waitForFunction(()=>!document.querySelector('#islandTrip iframe'));assert.equal(page.frames().length,1,'the island is gone from memory');await page.waitForTimeout(800);await shot('home')
 await page.click('[data-trip-skip]');await page.waitForSelector('#islandTrip',{state:'hidden',timeout:5000})
 await page.waitForSelector('#use:has-text("꾸버랜드행 기차 타기")');await page.keyboard.press('Space');await page.waitForSelector('#stationChoice[open]')
 assert.deepEqual(errors,[]);console.log('PASS '+id+' '+width+': board, ride, retry, arrival, walk, sky, ride home')
}finally{await browser.close();server.close()}
