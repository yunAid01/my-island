// Two real pages on one simulated relay: a friend's Boksul is taken with X, a tool
// in hand or not, and taken back by its owner with X. Roles: two arguments, 0 2. The relay drops nothing and no outside service is contacted.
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
const base='http://127.0.0.1:'+server.address().port,topics=new Map(),errors=[]
function socket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws)}
  if(m.event!=='broadcast'){ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}));return}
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
  return p
}
const roles=process.argv.slice(2,4).map(Number)
if(roles.length<2)roles.splice(0,2,0,2)
const name=roles.join('-'),shown=(p,text)=>p.waitForFunction(text=>{const b=document.querySelector('#petDash');return !b.hidden&&b.textContent===text},text,{timeout:60000})
const gone=p=>p.waitForFunction(()=>document.querySelector('#petDash').hidden,{},{timeout:60000})
try{
 const [a,b]=await Promise.all(roles.map(open))
 for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/'),{},{timeout:90000})
 // Nobody moves, so the pets are away playing; the rod stays in hand until the press.
 await a.keyboard.press('KeyG');await a.locator('[data-tool=rod]').first().click()
 await a.waitForTimeout(12000)
 await shown(a,'X · 복슬이 뺏기')
 await a.screenshot({path:`.local-only/pet-snatch-${name}-1-button.png`})
 await a.keyboard.press('KeyX');await gone(a)
 await shown(b,'X · 복슬이 되찾기!')
 // Longer than the claim's twelve seconds: idle play must leave the carried pet alone.
 await b.waitForTimeout(14000)
 await Promise.all([a,b].map((p,i)=>p.screenshot({path:`.local-only/pet-snatch-${name}-2-held-${i}.png`})))
 await b.keyboard.press('KeyX');await gone(b)
 await shown(a,'X · 복슬이 뺏기')
 await b.waitForTimeout(1500)
 await b.screenshot({path:`.local-only/pet-snatch-${name}-3-back.png`})
 assert.deepEqual(errors,[])
 console.log('PASS taken with the rod in hand and taken back',name)
}finally{await browser.close();server.close()}
