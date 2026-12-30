import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/land/settlement.ts'
// Real login, profile and garden handlers over an in-memory store, with every
// page joined by one pretend realtime socket. Nothing here reaches production.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
const roomSync=process.env.ROOM_SYNC_BROWSER_TEST==='1'
process.env.VERCEL_ENV=roomSync?'preview':'test'
if(roomSync)process.env.ISLAND_ROOM_SYNC_PILOT='1'
const rows=new Map(),field=settlement(null)
let gardenRev=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:command.op==='seed'&&gardenRev===1,receipts:[0,0,0]})
 }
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
const base='http://127.0.0.1:'+server.address().port,topics=new Map(),mail=[]
function socket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws)}
  if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  else if(m.event==='broadcast'){
   if(m.payload.event==='visit'||m.payload.event==='look')mail.push({event:m.payload.event,...m.payload.payload})
   for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{}
  }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),errors=[]
// `screen` replaces the page size and `setup` runs on the page before the game does.
const open=async(role,home,screen,setup)=>{
 const context=await browser.newContext(screen??{viewport:role?{width:390,height:760}:{width:900,height:640}}),p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.graphics-quality.v1','low')})
 await setup?.(p)
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await p.routeWebSocket('**',socket)
 if(home)await p.addInitScript(({role,home})=>{const k='kkuik.visitor.'+role+'.kkuik.homestead.v1';if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(home))},{role,home})
 await p.goto(base+(roomSync?'/?roomSync=1':''))
 await p.fill('#pass',role<2?process.env.ISLAND_PASS:guestPassword())
 await p.click('#login button[type=submit]')
 await p.selectOption('#mode',String(role))
 await p.click('#login button[type=submit]')
 await p.waitForSelector('#game:visible',{timeout:150000})
 console.log('opened role',role)
 return {p,context}
}
const close=async()=>{await browser.close();server.close()}
export {open,rows,mail,topics,errors,close}
