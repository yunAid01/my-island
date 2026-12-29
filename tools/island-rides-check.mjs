// Board every ride of 꾸버랜드 island the way a player does: queue, button, both views, get off.
// Use: npm run build && node tools/island-rides-check.mjs 390 [ship,wheel] (width, only these)
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {pickLine,needsLine} from './travel-pass.mjs'
import game from '../api/game.js'
import islands from '../api/islands.js'
needsLine('kkuber-land')
const id='kkuber-land',width=Number(process.argv[2]??390),phone=width<600,shots=process.env.SHOTS!=='0'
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
 const only=process.argv[3]?.split(',')
 const list=await isle.evaluate(()=>window.park.seats.rides.map(r=>({id:r.id,name:r.name,at:r.at,reach:r.reach,lap:r.lap,far:r.far})))
 await isle.evaluate(()=>window.park.mood.pick('한낮','맑음'))
 for(const r of list.filter(r=>!only||only.includes(r.id))){
  // Queue on open ground, use the real button, look from both views, get off on your own feet.
  const queue=await isle.evaluate(id=>{const {walk,seats}=window.park;seats.queue(id);return {...walk.me.at}},r.id)
  await isle.waitForFunction(n=>{const b=document.querySelector('#explore [data-board]');return !b.hidden&&b.textContent===n+' 타기'},r.name,{timeout:15000}).catch(()=>{throw Error(r.name+': no button at '+JSON.stringify(queue))})
  await isle.click('#explore [data-board]')
  const seat=()=>isle.evaluate(()=>{const s=window.park.seats;return [s.on,...s.seat.toArray()]}),track=[]
  await page.waitForTimeout(700);await isle.evaluate(()=>window.park.ride(5));await page.waitForTimeout(500)
  for(let i=0;i<8;i++){track.push(await seat());if(i===1&&shots){await page.waitForTimeout(1200);await page.screenshot({path:`.local-only/ride-${r.id}-out.png`})}await isle.evaluate(()=>window.park.ride(1))}
  // The rider is in the middle of a picture that really shows something.
  await isle.waitForFunction(()=>{const {camera,seats}=window.park,p=seats.seat.clone().project(camera);return Math.abs(p.x)<.9&&Math.abs(p.y)<.9&&p.z<1},null,{timeout:15000}).catch(()=>{throw Error(r.name+': the rider is out of view')})
  assert.ok(track.every(t=>t[0]),r.name+': still seated');const moved=Math.max(...track.map(t=>Math.hypot(...[1,2,3].map(k=>t[k]-track[0][k]))));assert.ok(moved>.5,r.name+' moves: '+moved)
  await isle.click('#aboard [data-eyes]');if(shots){await page.waitForTimeout(1200);await page.screenshot({path:`.local-only/ride-${r.id}-eyes.png`})}
  await isle.click('#aboard [data-off]');const after=await isle.evaluate(()=>({...window.park.walk.me.at,on:window.park.seats.on,walking:window.park.walk.me.active}))
  assert.ok(!after.on&&after.walking&&Math.hypot(after.x-queue.x,after.z-queue.z)<2,r.name+': back in the queue')
  let round=''
  if(r.lap||r.far){await isle.evaluate(id=>window.park.seats.board(id),r.id);round='never';for(let i=0;i<160;i++){await isle.evaluate(()=>{for(let k=0;k<4;k++)window.park.ride(.5)});await page.waitForTimeout(r.far&&i<30?90:40);if(!(await seat())[0]){round='ends by itself';break}}assert.equal(round,'ends by itself',r.name)}
  console.log(r.name,'· queue',Math.hypot(queue.x-r.at[0],queue.z+r.at[1]).toFixed(0)+' m · moved',moved.toFixed(1)+' m',round)
 }
 assert.deepEqual(errors,[]);console.log('PASS every ride '+width)
}finally{await browser.close();server.close()}
