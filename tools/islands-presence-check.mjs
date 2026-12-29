import assert from 'node:assert/strict'
import {needsLine} from './travel-pass.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import islands from '../api/islands.js'
import {settlement} from '../src/world/settlement.ts'
import {stationDoor} from '../src/world/city.ts'
import {samePlace,readPose} from '../src/world/pair.ts'
needsLine('dankook')

process.env.VERCEL_ENV='test'
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
const initial={version:1,role:0,home:settlement(null),fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:stationDoor.x,z:stationDoor.z,yaw:0}}
let row={revision:1,state:initial},writes=0
globalThis.fetch=async(url,opts)=>{
 const {expected_revision,new_state}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1'))return Response.json({revision:0,now:Date.now(),plots:null,changed:false,receipts:[0,0,0]})
 assert.ok(String(url).endsWith('/rpc/island_profile_v1'))
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 writes++;row={revision:row.revision+1,state:new_state};return Response.json({revision:row.revision})
}
const html=await readFile('dist/index.html'),handlers={'/api/game':game,'/api/profile':profile,'/api/garden':garden,'/api/islands':islands}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),handle=handlers[url.pathname]
 if(handle){
  req.query=Object.fromEntries(url.searchParams);let data=''
  for await(const chunk of req)data+=chunk
  req.body=data;res.status=n=>{res.statusCode=n;return res};return handle(req,res)
 }
 res.setHeader('Content-Type','text/html');res.end(html)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
let socket,topic,last,serial=0
const errors=[],packets=[]
const wait=async predicate=>{const until=Date.now()+90000;while(!predicate()&&Date.now()<until)await new Promise(ok=>setTimeout(ok,150));assert.ok(predicate(),'expected online transition')}
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000)
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')||r.request().url().startsWith('blob:')?r.continue():r.abort())
 await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){socket=ws;topic=m.topic}
  if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  if(m.event==='broadcast'&&m.payload.event==='pose'){last=m.payload.payload;packets.push(last)}
 }))
 await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS)
 await page.click('#login button[type=submit]');await page.selectOption('#mode','0');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible')
 await wait(()=>socket&&last?.zone==='home')
 socket.send(JSON.stringify({topic,event:'broadcast',payload:{event:'pose',payload:{role:1,zone:'home',seed:0,x:stationDoor.x+1,y:0,z:stationDoor.z,yaw:0,wave:false,action:'',age:0,session:'far-test-peer',revision:0,serial:++serial}}}))
 await page.waitForSelector('#use:has-text("꾸버랜드행 기차 타기")')
 await page.click('#use');await page.waitForSelector('#stationChoice[open]')
 const before={x:last.x,z:last.z},beforeWrites=writes,beforeHome=structuredClone(row.state.home),beforeFish=structuredClone(row.state.fish)
 await page.click('#stationChoice [data-line=dankook]')
 await wait(()=>last?.zone==='travel')
 assert.ok(readPose(last,1));assert.equal(samePlace(last,'home',0),false)
 assert.equal(last.action,'');assert.equal(last.park,undefined);assert.equal(last.city,undefined)
 await page.click('[data-trip-skip]');await page.waitForSelector('#islandTrip .wait',{state:'hidden'})
 const arrival=last
 await page.click('[data-trip-home]');await page.click('[data-trip-skip]');await page.waitForSelector('#islandTrip',{state:'hidden'})
 await wait(()=>last?.zone==='home')
 assert.ok(Math.hypot(last.x-before.x,last.z-before.z)<.25)
 assert.deepEqual(row.state.home,beforeHome);assert.deepEqual(row.state.fish,beforeFish)
 assert.equal(writes,beforeWrites)
 assert.equal(arrival.zone,'travel');assert.equal(page.frames().length,1)
 await page.reload();await page.fill('#pass',process.env.ISLAND_PASS)
 await page.click('#login button[type=submit]');await page.selectOption('#mode','0');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible')
 await wait(()=>last?.zone==='home')
 assert.deepEqual(row.state.home,beforeHome);assert.deepEqual(row.state.fish,beforeFish)
 assert.deepEqual(errors,[])
 console.log('PASS actual online player: admitted from home, away pose accepted by peer wire, no save writes during trip, return and reconnect preserve home/fish')
}finally{await browser.close();server.close()}
