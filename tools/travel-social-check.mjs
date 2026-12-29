import assert from 'node:assert/strict'
import {buyParkPass,payFare,pickLine} from './travel-pass.mjs'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/settlement.ts'
import {lineOpen} from '../src/world/station-lines.ts'

// Fully isolated two-browser session: neither HTTP nor WebSocket reaches production.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const saves=new Map(),field=settlement(null)
let gardenRev=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:command.op==='seed'&&gardenRev===1,receipts:[0,0,0]})
 }
 assert.ok(String(url).endsWith('/rpc/island_profile_v1'))
 const row=saves.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const handlers={'/api/game':game,'/api/profile':profile,'/api/garden':garden}
const server=createServer(async(req,res)=>{
 const handler=handlers[req.url]
 if(handler){let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const topics=new Map(),observed=new Map()
function isolatedSocket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){
   joined=m.topic
   if(!topics.has(joined))topics.set(joined,new Set())
   topics.get(joined).add(ws)
   ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  }else if(m.event==='heartbeat'){
   ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  }else if(m.event==='broadcast'){
   if(m.payload.event==='pose'){
    const p=m.payload.payload
    observed.set(p.role,p)
   }
   for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{}
  }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
const errors=[],pages=[]
await mkdir('.local-only',{recursive:true})
const crewRow=(p,name)=>p.locator('#crewPanel article').filter({hasText:name})
async function awaitArrivals(place){
 for(let i=0;i<100;i++){
  const a=observed.get(0),b=observed.get(1)
  if(a?.[place]&&b?.[place]){
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1,'two arrival positions overlap')
   return
  }
  await new Promise(ok=>setTimeout(ok,100))
 }
 assert.fail('Missing two observed '+place+' arrivals')
}
const menu=(p,where)=>p.locator(where+' [data-travel-menu]')
async function checkMenu(p,where,tag){
 for(const [action,dialog] of [['bag','#fishBook'],['quests','#questPages'],['calendar','#lifeCalendar'],['friends','#crewPanel'],['quality','#graphicsPanel']]){
  await menu(p,where).click()
  await p.locator('#travelMenus[open] [data-travel-action='+action+']').click()
  await p.locator(dialog+'[open]').waitFor()
  if(action==='bag'){await p.waitForTimeout(1200);await p.screenshot({path:'.local-only/travel-bag-'+tag+'.png'})}
  await p.keyboard.press('Escape')
  await p.locator(dialog).waitFor({state:'hidden',timeout:10000})
 }
}
async function chat(p,other,s,where,mobile=false){
 if(mobile){await p.locator('#funfair [data-travel-menu]').tap();await p.locator('#travelMenus[open] [data-travel-action=chat]').tap()}else await p.keyboard.press('KeyC')
 await p.locator('#chatPanel[open]').waitFor()
 await p.locator('#chatPanel input').fill(s)
 await p.locator('#chatPanel button[type=submit]').click()
 // With the log closed, a friend's words show in the preview by the chat button, not over the head.
 await other.locator('#chatNotice').filter({hasText:s}).waitFor({state:'visible',timeout:20000})
 await other.locator(where).click()
 await other.locator('#chatPanel li span').filter({hasText:s}).waitFor({timeout:20000})
 await p.locator('#chatPanel em').filter({hasText:'전달됨'}).waitFor({timeout:15000})
 await Promise.all([p.keyboard.press('Escape'),other.keyboard.press('Escape')])
}
async function follow(guest,destination){
 await guest.click('#crew')
 const row=crewRow(guest,'윤꾸익')
 await row.locator('span').filter({hasText:destination}).waitFor({timeout:30000})
 await row.locator('.follow').click()
}
try{
 for(const [i,[width,height]] of [[1280,720],[390,844]].entries()){
  const page=await browser.newPage({viewport:{width,height},hasTouch:i===1});pages.push(page)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.routeWebSocket('**',isolatedSocket)}
 await Promise.all(pages.map(async(p,i)=>{
  await p.goto(base);await p.fill('#pass',process.env.ISLAND_PASS);await p.click('#login button[type=submit]')
  await p.selectOption('#mode',String(i));await p.click('#login button[type=submit]')
  await p.waitForSelector('#game:visible',{timeout:120000})
  await p.click('#graphicsQuality');await p.selectOption('#qualityMode','low');await p.keyboard.press('Escape')
 }))
 const [host,guest]=pages
 await host.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/4'),{},{timeout:90000})
 if(lineOpen('city')){ // closed for now
 await host.click('#openIsleMap');await host.click('#isleMap [data-walk=station]')
 await host.waitForSelector('#use:has-text("꾸버랜드행 기차 타기")',{timeout:180000});await host.keyboard.press('Space');await pickLine(host,'city');await payFare(host)
 await host.waitForSelector('[data-city-skip]:visible',{timeout:30000});await host.click('[data-city-skip]')
 await host.waitForSelector('#futureCity output:has-text("미래도시 ·")',{timeout:60000})
 await follow(guest,'미래도시');await guest.click('#fareTalk [data-fare-pay]',{timeout:180000})
 await guest.waitForSelector('[data-city-skip]:visible',{timeout:180000});await guest.click('[data-city-skip]')
 await guest.waitForSelector('#futureCity output:has-text("미래도시 ·")',{timeout:60000})
 await awaitArrivals('city')
 await checkMenu(host,'#futureCity','city-desktop')
 await checkMenu(guest,'#futureCity','city-mobile')
 await chat(host,guest,'같이 미래도시 산책하자!','[data-city-chat]')
 await Promise.all(pages.map(p=>p.screenshot({path:'.local-only/travel-city-'+(p===host?'desktop':'mobile')+'.png'})))
 await Promise.all(pages.map(async p=>{await p.click('[data-city-return]');await payFare(p);await p.waitForSelector('[data-city-skip]:visible');await p.click('[data-city-skip]');await p.waitForSelector('#futureCity',{state:'hidden',timeout:60000})}))
 }
 await host.click('#play');await host.click('[data-play-page=outings]');await host.click('#visitPark')
 await host.click('#parkTrip [data-trip-skip]',{timeout:180000});await host.waitForSelector('#funfair[data-mode=ferry]',{timeout:60000});await host.click('#funfair .act')
 await host.waitForSelector('#funfair[data-mode=walk]',{timeout:120000})
 await follow(guest,'꾸버랜드')
 await guest.click('#parkTrip [data-trip-skip]',{timeout:180000});await guest.waitForSelector('#funfair[data-mode=ferry]',{timeout:60000});await guest.click('#funfair .act')
 await guest.waitForSelector('#funfair[data-mode=walk]',{timeout:120000})
 await awaitArrivals('park')
 await Promise.all(pages.map(buyParkPass))
 await checkMenu(host,'#funfair','park-desktop')
 await checkMenu(guest,'#funfair','park-mobile')
 await chat(guest,host,'복슬이도 같이 왔어!','#parkChat',true)
 await Promise.all(pages.map(p=>p.screenshot({path:'.local-only/travel-park-'+(p===host?'desktop':'mobile')+'.png'})))
 assert.deepEqual(errors,[])
 for(const {state} of saves.values())assert.notEqual(state?.spot?.zone,'travel');console.log('PASS two isolated sessions: normal join routes, both menus, chat delivery, saved spot remains non-travel')
}finally{await browser.close();server.close()}
