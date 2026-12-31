// Two real pages of the built game on one simulated relay: one player holds the
// toy hammer on the other, and both pages are captured at every stage.
// The attacker holds a bought hammer: KIND=0 to 8, 4 when left out.
// Run `npm run build` first. No outside service is contacted.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {hammerKinds} from '../src/world/monsters/hammer-kinds.ts'
import {settlement} from '../src/world/land/settlement.ts'
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const rows=new Map(),field=settlement(null)
const kind=Number(process.env.KIND??4)
async function saved(role){
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 if(role===0&&kind)state.home.isles={['hammer.'+hammerKinds[kind].id]:1,'hammer.held':kind}
 assert.ok(validProfile(state,role%2),'the server accepts a bought hammer')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await saved(slot),visitor:await saved(slot+2),letters:[],farm:null},1)})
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
const base='http://127.0.0.1:'+server.address().port,topics=new Map(),poses=[],errors=[]
function socket(ws){
 let joined
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws)}
  if(m.event!=='broadcast'){ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}));return}
  if(m.payload.event==='pose')poses.push(m.payload.payload)
  for(const client of topics.get(m.topic)??[])if(client!==ws)try{client.send(raw)}catch{ /* closed */ }
 })
 ws.onClose(()=>topics.get(joined)?.delete(ws))
}
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const open=async role=>{
 const context=await browser.newContext({viewport:{width:760,height:560}}),p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  // Captures take longer than a slam lasts, so the game's own clock can be slowed.
  const real=performance.now.bind(performance);let from=real(),base=from,rate=1
  performance.now=()=>base+(real()-from)*rate
  // The shared clock follows the wall clock, so that has to slow down as well.
  const day=Date.now()-performance.now();Date.now=()=>Math.round(day+performance.now())
  // Remember each tone's first pitch, to know what a page let its player hear.
  const heard=window.heard=[],make=AudioContext.prototype.createOscillator
  AudioContext.prototype.createOscillator=function(){
   const tone=make.call(this),set=tone.frequency.setValueAtTime.bind(tone.frequency)
   tone.frequency.setValueAtTime=(hz,at)=>{heard.push(Math.round(hz));return set(hz,at)}
   return tone
  }
  window.gameSpeed=n=>{base=performance.now();from=real();rate=n}
  localStorage.setItem('kkuik.graphics-quality.v1','low')})
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await p.routeWebSocket('**',socket)
 await p.goto(base);await p.fill('#pass',role<2?process.env.ISLAND_PASS:guestPassword());await p.click('#login button[type=submit]')
 await p.selectOption('#mode',String(role));await p.click('#login button[type=submit]')
 await p.waitForSelector('#game:visible',{timeout:150000})
 return p
}
try{
 // Seats 0 and 2 are different pairs, so each sees the other as a visitor.
 const [a,b]=await Promise.all([open(0),open(2)]),pages=[a,b]
 for(const p of pages)await p.waitForFunction(()=>document.querySelector('#crew')?.textContent.includes('2/4'),{},{timeout:90000})
 const place=role=>poses.findLast(p=>p.role===role)
 await a.waitForTimeout(2500)
 // Walk up to arm's length in short steps, reading the positions both pages share.
 const gap=()=>{const me=place(0),to=place(2);return {x:to.x-me.x,z:to.z-me.z}}
 for(let i=0;i<80;i++){
  const {x,z}=gap(),d=Math.hypot(x,z)
  if(d>1.25&&d<1.75)break
  const [dx,dz]=d<1.25?[-x||-1,-z]:[x,z],across=Math.abs(dx)>Math.abs(dz),key=across?dx>0?'ArrowRight':'ArrowLeft':dz>0?'ArrowDown':'ArrowUp'
  await a.keyboard.down(key);await a.waitForTimeout(d>4?300:90);await a.keyboard.up(key);await a.waitForTimeout(620)
 }
 assert.ok(await a.locator('#toyHammer').isVisible(),'next to the friend: '+JSON.stringify(gap()))
 for(const p of pages){await p.mouse.move(380,250);for(let i=0;i<12;i++)await p.mouse.wheel(0,-240)}
 const shots=async name=>Promise.all(pages.map((p,i)=>p.screenshot({path:`.local-only/hold-${name}-${i?'target':'own'}.png`})))
 await a.waitForTimeout(800);poses.length=0
 const speed=n=>Promise.all(pages.map(p=>p.evaluate(n=>window.gameSpeed(n),n)))
 await speed(.6);const began=Date.now()
 await a.keyboard.down('KeyH')
 for(let i=0;i<7;i++){await shots('whirl-'+i);await a.waitForTimeout(400)}
 await a.waitForFunction(()=>document.querySelector('#toyHammer').textContent.includes('최대'))
 await shots('full')
 await speed(.08);await a.keyboard.up('KeyH')
 for(let i=0;i<11;i++)await shots('slam-'+i)
 const seconds=(Date.now()-began)/1000
 await speed(1);await a.waitForTimeout(1500);await shots('after')
 const sent=poses.filter(p=>p.role===0&&p.action==='hammer')
 assert.ok(sent.length&&sent.every(p=>p.hammerKind===(kind||undefined)),'the kind of hammer travels with every swing')
 assert.ok(sent.some(p=>p.age>1&&p.hammerTarget===2),'the charge was shared')
 assert.ok(sent.some(p=>p.age<=1&&p.hammerPower===100),'the full slam was shared')
 assert.ok(sent.length<seconds*2.2+3,'a held hammer adds no extra traffic: '+sent.length+' in '+seconds)
 for(const [i,p] of pages.entries()){
  const heard=await p.evaluate(()=>window.heard),count=hz=>heard.filter(h=>h===hz).length
  // Eight stages, one squeak with its thump, one spring back.
  assert.deepEqual([...[1,2,3,4,5,6,7,8].map(n=>330+48*n),292,170,250].map(count),Array(11).fill(1),(i?'target':'own')+' page sounds: '+heard)
 }
 assert.equal(place(0).action,'')
 assert.deepEqual(errors,[])
 console.log('PASS charge and slam seen on both pages; look at .local-only/hold-*.png')
}finally{await browser.close();server.close()}
