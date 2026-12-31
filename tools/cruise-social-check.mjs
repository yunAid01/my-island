import {boardShip} from './travel-pass.mjs'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {waitingAt} from '../src/world/cruise/ports.ts'
import {callAt} from '../src/world/cruise/timetable.ts'

// Two friends wait for the ship at 언덕항구, sail together and get off at 리스항구.
// Run `npm run build` first. Fully isolated two-browser session: neither HTTP nor WebSocket reaches production.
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
 if(handler){if(req.url==='/api/game')res.setHeader('X-Island-Legacy-Layout','legacy-4') // the live world, with the harbour
  let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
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
await mkdir('.local-only/cruise',{recursive:true})
setWestStationLayout(true)
const both=run=>Promise.all(pages.map(run)),shot=name=>both((p,i)=>p.screenshot({path:'.local-only/cruise/two-'+name+'-'+i+'.png'}))
async function poses(ok,what){
 for(let i=0;i<150;i++){
  const a=observed.get(0),b=observed.get(1)
  if(a&&b&&ok(a)&&ok(b)){const d=Math.hypot(a.x-b.x,a.z-b.z);assert.ok(d>.5&&d<8,what+': apart '+d);console.log(what,d.toFixed(2)+'m apart');return}
  await new Promise(ok=>setTimeout(ok,100))
 }
 assert.fail(what+' '+JSON.stringify([...observed.values()].map(p=>[p.x,p.y,p.z])))
}
const label=(p,text)=>p.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text,{timeout:60000})
let ahead=0
// Both games jump on the shared clock by the same number of seconds.
async function skipTo(find){let n=0;const now=Date.now()/1000+ahead;while(!find(now+n))n+=.25;ahead+=n;await both(p=>p.evaluate(n=>{const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+n*1000},n))}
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
 await pages[0].waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/4'),{},{timeout:90000})
 await both(async p=>{
  await p.click('#openIsleMap');await p.click('#isleMap [data-walk=station]');await p.waitForSelector('#use:has-text("언덕항구 들어가기")',{timeout:180000})
 })
 await skipTo(t=>callAt('hill',t).wait>90&&callAt('hill',t).wait<115)
 await both(async p=>{await boardShip(p,'lap');await label(p,'그만 기다리기')})
 await poses(p=>waitingAt(p)==='hill','waiting together');await pages[0].waitForTimeout(1500);await shot('waiting')
 await skipTo(t=>callAt('hill',t).wait===0&&callAt('hill',t+4).wait===0)
 await both(p=>label(p,'언덕항구에 내리기'))
 await skipTo(t=>callAt('hill',t).wait>0);await both(p=>label(p,'다음은 리스항구'));await pages[0].waitForTimeout(4000)
 await poses(p=>waitingAt(p)===undefined&&p.y>3,'aboard together');await shot('aboard')
 // One walks round the deck; the other hears of the place on board, not only of the sea.
 const was=observed.get(0).deck;assert.equal(was?.length,4);await pages[0].keyboard.down('ArrowUp');await pages[0].waitForTimeout(2500);await pages[0].keyboard.up('ArrowUp');await pages[0].waitForTimeout(1500)
 const is=observed.get(0).deck;console.log('walked on deck',was,is);assert.ok(Math.hypot(is[0]-was[0],is[1]-was[1])>.4);await poses(p=>p.deck,'on foot together');await shot('deck')
 await skipTo(t=>callAt('front',t).wait>0) // the other ship leaves first
 await skipTo(t=>callAt('front',t).wait===0&&callAt('front',t+16).wait===0);await both(p=>label(p,'리스항구에 내리기'));await both(p=>p.click('#use'))
 await poses(p=>p.y<3&&p.z>130,'ashore together');await pages[0].waitForTimeout(1000);await shot('ashore')
 assert.deepEqual(errors,[]);console.log('PASS two friends wait, sail and get off together')
}catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close();server.close()}
