import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/settlement.ts'
import {mainHomes} from '../src/world/main-homes.ts'
// Two real pages: an owner's seat knocks at the first guest's door, is let in,
// looks round and leaves. The guest's room must come through unchanged.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const out=process.env.CHECK_DIR??'private/house-visit',rows=new Map(),field=settlement(null)
await mkdir(out,{recursive:true})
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
   if(m.payload.event==='visit')mail.push(m.payload.payload)
   for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{}
  }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),errors=[]
const open=async(role,home)=>{
 const context=await browser.newContext({viewport:role?{width:390,height:760}:{width:900,height:640}}),p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.graphics-quality.v1','low')})
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await p.routeWebSocket('**',socket)
 if(home)await p.addInitScript(({role,home})=>{const k='kkuik.visitor.'+role+'.kkuik.homestead.v1';if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(home))},{role,home})
 await p.goto(base)
 await p.fill('#pass',role<2?process.env.ISLAND_PASS:guestPassword())
 await p.click('#login button[type=submit]')
 await p.selectOption('#mode',String(role))
 await p.click('#login button[type=submit]')
 await p.waitForSelector('#game:visible',{timeout:150000})
 console.log('opened role',role)
 return {p,context}
}
const use=async(p,label)=>{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},label,{timeout:30000}).catch(async e=>{await p.screenshot({path:out+'/stuck.png'});console.log(await p.evaluate(()=>[document.querySelector('#use').textContent,document.querySelector('#crew')?.textContent]),[...rows].map(([k,r])=>[k,r.state?.spot]));throw e});await p.evaluate(()=>document.querySelector('#use').click())}
try{
 const first=await open(0)
 for(let i=0;i<120&&!rows.get(0)?.state;i++)await first.p.waitForTimeout(500)
 await first.context.close()
 const row=rows.get(0),{door}=mainHomes[2]
 assert.ok(row?.state,'owner profile saved')
 row.state.spot={...row.state.spot,zone:'home',seed:0,x:door.x,z:door.z,yaw:Math.PI}
 const pieces=[{index:0,x:0,z:1,turn:0},{index:3,x:3,z:1,turn:0}]
 const host=await open(2,{...settlement(null),levels:[1,0],furniture:[0,3],furnitureRooms:{'0.0':pieces}})
 const guest=await open(0)
 await use(guest.p,'의 집 방문하기')
 await guest.p.waitForSelector('.visitCard[data-kind=door]')
 await guest.p.screenshot({path:out+'/door.png'})
 await guest.p.click('.visitCard [data-yes]')
 const ask=host.p.locator('.visitCard[data-kind=ask]')
 await ask.waitFor({timeout:60000})
 await host.p.screenshot({path:out+'/ask.png'})
 assert.match(await ask.innerText(),/허용할까요/)
 assert.equal(await guest.p.locator('#game.indoors').count(),0,'waits outside')
 await ask.locator('[data-yes]').click()
 await guest.p.waitForSelector('#game.indoors',{state:'attached',timeout:60000})
 assert.equal(await ask.count(),0)
 await guest.p.waitForTimeout(2500)
 await guest.p.screenshot({path:out+'/inside.png'})
 assert.equal(await guest.p.locator('#openRoomDecor').isVisible(),false,'nothing to decorate')
 assert.equal(await guest.p.locator('#roomControls select option').count(),2)
 assert.equal(await guest.p.evaluate(()=>document.querySelector('#game').dataset.roomKey),'house:2')
 assert.deepEqual(mail.filter(m=>m.mail.kind==='room'&&m.mail.room===0).at(-1).mail.pieces,pieces.flatMap(p=>[p.index,p.x*2,p.z*2,p.turn]))
 await guest.p.click('#roomLeave')
 await guest.p.waitForFunction(()=>!document.querySelector('#game').classList.contains('indoors'))
 await guest.p.waitForTimeout(3000)
 const kept=await host.p.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.visitor.2.kkuik.profile.v1.0')).state.home.furnitureRooms)
 assert.deepEqual(kept,{'0.0':pieces},'the owner finds every piece where it was')
 assert.deepEqual(errors,[])
 console.log('PASS knock, consent, a look-only visit and the way out')
}finally{await browser.close();server.close()}
