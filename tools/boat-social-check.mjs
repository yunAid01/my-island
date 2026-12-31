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
import {boardingPlace,jetties} from '../src/world/boats/moorings.ts'
import {from} from '../src/world/boats/hulls.ts'

// Somebody takes their yacht out while a friend watches from the jetty: the
// friend sees the same boat, with its owner in it. Run `npm run build` first.
// Fully isolated two-browser session: neither HTTP nor WebSocket reaches production.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
setWestStationLayout(true)
const shore=from(jetties[0],-.3,12.6),dock=boardingPlace(0)
const start=[[dock.x,dock.z],[shore.x,shore.z]].map(([x,z],role)=>({version:1,role,home:{...settlement(null),watercraft:{owned:['banana','motorboat','yacht'],equipped:'yacht'}},fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x,z,yaw:0}}))
const saves=new Map(),field=settlement(null)
let gardenRev=0,seats=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:command.op==='seed'&&gardenRev===1,receipts:[0,0,0]})
 }
 assert.ok(String(url).endsWith('/rpc/island_profile_v1'))
 if(!saves.has(player)){console.log('player',player);saves.set(player,{revision:1,state:start[Number(player)]??start[seats++]})}
 const row=saves.get(player)
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const handlers={'/api/game':game,'/api/profile':profile,'/api/garden':garden}
const server=createServer(async(req,res)=>{
 const handler=handlers[req.url]
 if(handler){if(req.url==='/api/game')res.setHeader('X-Island-Legacy-Layout','legacy-4')
  let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,topics=new Map(),observed=new Map()
function isolatedSocket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw),reply=()=>ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws);reply()}
  else if(m.event==='heartbeat')reply()
  else if(m.event==='broadcast'){
   if(m.payload.event==='pose'){const p=m.payload.payload;observed.set(p.role,p)}
   for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{}
  }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
const errors=[],pages=[]
await mkdir('.local-only/boats',{recursive:true})
const shot=name=>Promise.all(pages.map((p,i)=>p.screenshot({path:'.local-only/boats/two-'+name+'-'+i+'.png'})))
const told=async(ok,what)=>{for(let i=0;i<200;i++){const p=observed.get(0);if(p&&ok(p)){console.log(what,JSON.stringify(p.boat));return p}await new Promise(ok=>setTimeout(ok,100))}assert.fail(what+' '+JSON.stringify(observed.get(0)))}
try{
 for(const [i,[width,height]] of [[1100,700],[1100,700]].entries()){
  const page=await browser.newPage({viewport:{width,height}});pages.push(page)
  page.on('pageerror',e=>errors.push(i+' '+e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());await page.routeWebSocket('**',isolatedSocket)}
 await Promise.all(pages.map(async(p,i)=>{
  await p.goto(base);await p.fill('#pass',process.env.ISLAND_PASS);await p.click('#login button[type=submit]')
  await p.selectOption('#mode',String(i));await p.click('#login button[type=submit]')
  await p.waitForSelector('#game:visible',{timeout:120000})
  await p.click('#graphicsQuality');await p.selectOption('#qualityMode','low');await p.keyboard.press('Escape');if(await p.locator('#hudMore').getAttribute('aria-expanded')==='true')await p.click('#hudMore')
 }))
 const [me]=pages
 await me.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/4'),{},{timeout:90000})
 await me.waitForFunction(()=>/별빛 요트 타기/.test(document.querySelector('#use').textContent),{},{timeout:60000})
 await me.waitForTimeout(3000);await told(p=>p.boat?.id==='yacht'&&!p.boat.on,'moored');await shot('moored')
 await me.keyboard.press('Space');await told(p=>p.boat?.on,'aboard');await me.waitForTimeout(1500);await shot('aboard')
 const before=observed.get(0);await me.keyboard.down('ArrowRight');await me.waitForTimeout(3500);await shot('sailing');await me.keyboard.up('ArrowRight')
 const after=await told(p=>p.boat?.on&&Math.hypot(p.x-before.x,p.z-before.z)>4,'under way');assert.ok(after.y<0,'at sea level')
 assert.deepEqual(errors,[]);console.log('PASS a friend sees the yacht sail')
}catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close();server.close()}
