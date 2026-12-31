// Two real pages on one simulated relay: an order on one phone is carried out
// on the other. The relay drops nothing and no outside service is contacted.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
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
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1'))return Response.json({revision:1,now:Date.now(),plots:field.plots,changed:false,receipts:[0,0,0]})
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
const base='http://127.0.0.1:'+server.address().port,topics=new Map(),mails=[],errors=[]
function socket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws)}
  if(m.event!=='broadcast'){ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}));return}
  // Building plots and felled trees also introduce themselves this way when somebody arrives.
  if(m.payload.event==='visit'&&!/^(?:isle|trees-)/.test(String(m.payload.payload.mail?.kind)))mails.push(m.payload.payload)
  for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{ /* closed */ }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const open=async role=>{
 const context=await browser.newContext({viewport:{width:760,height:560}}),p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('kkuik.graphics-quality.v1','low');localStorage.setItem('kkuik.pet-commands.open','1')})
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await p.routeWebSocket('**',socket)
 await p.goto(base);await p.fill('#pass',role<2?process.env.ISLAND_PASS:guestPassword());await p.click('#login button[type=submit]')
 await p.selectOption('#mode',String(role));await p.click('#login button[type=submit]')
 await p.waitForSelector('#game:visible',{timeout:150000})
 await p.waitForSelector('#petOrders',{state:'attached',timeout:90000})
 return p
}
try{
 // Role 0 and 2 are in different pairs; 0's pets arrive on 2's page as visitors.
 const [a,b]=await Promise.all([open(0),open(2)])
 for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/4'),{},{timeout:90000})
 // Nobody moves: the pets of 0 play the same game on both pages, without a message.
 await b.waitForFunction(()=>Date.now()/1000%14>6&&Date.now()/1000%14<7,{},{timeout:60000,polling:50})
 await b.waitForTimeout(13000)
 await Promise.all([a.screenshot({path:'.local-only/pet-idle-own.png'}),b.screenshot({path:'.local-only/pet-idle-friend.png'})])
 assert.deepEqual(mails,[])
 await a.locator('[data-order=attention]').click()
 await b.waitForTimeout(5000)
 assert.equal(await a.locator('[data-order=attention][aria-pressed=true]').count(),1,'still standing at attention')
 await Promise.all([a.screenshot({path:'.local-only/pet-orders-own-attention.png'}),b.screenshot({path:'.local-only/pet-orders-friend-attention.png'})])
 assert.deepEqual(mails.map(m=>[m.role,m.mail]),[[0,{kind:'pet-command',command:'attention'}]],'one message to the one friend online')
 assert.equal(await b.locator('#petOrders [aria-pressed=true]').count(),0,"a friend's order does not press my buttons")
 await a.locator('[data-order=roll]').click();await b.waitForTimeout(900)
 await b.screenshot({path:'.local-only/pet-orders-friend-roll.png'})
 await a.locator('[data-order=come]').click();await b.waitForTimeout(1500)
 await a.locator('[data-order=disc]').click();await b.waitForTimeout(3200)
 await Promise.all([a.screenshot({path:'.local-only/pet-orders-own-disc.png'}),b.screenshot({path:'.local-only/pet-orders-friend-disc.png'})])
 const {toss}=mails.at(-1).mail
 assert.ok(toss?.toy==='disc'&&Number.isFinite(toss.to.x)&&toss.first>=0,'the throw tells where it lands and who wins')
 // Snow on a friend: the same trick on both pages, and both see who gets it.
 await a.locator('[data-order=come]').click();await b.waitForTimeout(2500)
 for(const n of [1,2]){
  await a.locator('#petOrders .bite').click({timeout:60000})
  for(const wait of [2600,2000]){await b.waitForTimeout(wait);await Promise.all([a.screenshot({path:`.local-only/pet-bite-own-${n}-${wait}.png`}),b.screenshot({path:`.local-only/pet-bite-friend-${n}-${wait}.png`})])}
  const {bite}=mails.at(-1).mail
  assert.ok(bite?.target===2&&bite.first===0,'Boksul throws at the friend')
 }
 assert.deepEqual(errors,[])
 console.log('PASS order carried out on the other page; look at the captures')
}finally{await browser.close();server.close()}
