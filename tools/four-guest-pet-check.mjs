import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/land/settlement.ts'
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const rows=new Map(),field=settlement(null)
let gardenRev=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:command.op==='seed'&&gardenRev===1,receipts:[0,0,0]})
 }
 assert.ok(String(url).endsWith('/rpc/island_profile_v1'))
 const row=rows.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 rows.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const server=createServer(async(req,res)=>{
 const handler={'/api/game':game,'/api/profile':profile,'/api/garden':garden}[req.url]
 if(handler){let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const topics=new Map(),packets=[]
function socket(ws){
 let joined,serial=0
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
    const self=m.payload.payload
    packets.push({topic:m.topic,...self})
    for(const role of [0,1,2,3].filter(r=>r!==self.role)){
     ws.send(JSON.stringify({event:'broadcast',topic:m.topic,payload:{event:'pose',payload:{role,zone:'home',seed:0,x:role*2-3,y:0,z:3,yaw:0,wave:false,action:'',age:0,session:'synthetic-'+role,revision:0,serial:++serial,companionLooks:role%2?{park:'bunny'}:{tiger:'star'}}}}))
    }
   }
   for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{}
  }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
const open=async(role,seed=false)=>{
 const context=await browser.newContext({viewport:role%2?{width:390,height:844}:{width:800,height:600},hasTouch:!!(role%2)})
 const p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.graphics-quality.v1','low')})
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await p.routeWebSocket('**',socket)
 if(seed&&role>=2)await p.addInitScript(({role,home})=>{
  const k='kkuik.visitor.'+role+'.'
  localStorage.setItem(k+'kkuik.homestead.v1',JSON.stringify(home))
  localStorage.setItem(k+'kkuik.pets.v1.'+(role%2),JSON.stringify(role===2?{tiger:'star'}:{park:'bunny'}))
 },{role,home:{...settlement(null),miles:role*123}})
 await p.goto(base)
 await p.fill('#pass',role<2?process.env.ISLAND_PASS:guestPassword())
 await p.click('#login button[type=submit]')
 await p.selectOption('#mode',String(role))
 await p.click('#login button[type=submit]')
 await p.waitForSelector('#game:visible',{timeout:150000})
 console.log('opened role',role)
 return {p,context,role}
}
try{
 // One WebGL page at a time to protect the low-memory host. Each sees three simulated peers.
 for(const role of [2,3]){
  const {p,context}=await open(role,true)
  await p.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('4/4'),{},{timeout:120000})
  console.log('all four seen by role',role)
  await p.waitForFunction(()=>document.querySelector('#saveState')?.dataset.status==='saved',{},{timeout:120000})
  const v=packets.find(q=>q.role===role&&q.companionLooks?.[role===2?'tiger':'park']===(role===2?'star':'bunny'))
  assert.ok(v,'guest appearance on public pose')
  await context.close()
  const after=await open(role,false)
  const state=await after.p.evaluate(role=>JSON.parse(localStorage.getItem('kkuik.visitor.'+role+'.kkuik.profile.v1.'+(role%2))),role)
  assert.equal(state.state.home.miles,role*123)
  assert.equal(state.state.petOutfits[role===2?'tiger':'park'],role===2?'star':'bunny')
  console.log('new isolated browser restored guest',role,'revision',state.revision)
  await after.context.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS three simulated peers visible to each guest and two guest profile reconnects; synthetic store, no production access')
}finally{await browser.close();server.close()}
