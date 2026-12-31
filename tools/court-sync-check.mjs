import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
import {flightOf,waiting} from '../src/world/sports/rules.ts'
import {courts,futsal,onMap,local} from '../src/world/sports/courts.ts'
// Two people in the real game meet on a court, friend against friend, and see
// one ball and one score: node tools/court-sync-check.mjs tennis|hoops|futsal
// Saves live in memory and the relay between the pages is local.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const sport=process.argv[2]??'tennis',court=courts[sport],field=settlement(null)
const save=role=>{const p=onMap(court,role?4:-4,role?1.2:-1.2);return {version:1,role,home:settlement(null),fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:p.x,z:p.z,yaw:0}}}
const rows=new Map([0,1].map(role=>[role,{revision:1,state:save(role)}]))
let gardenRev=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:false,receipts:[0,0,0]})
 }
 const row=rows.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 rows.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const server=createServer(async(req,res)=>{
 const handler={'/api/game':game,'/api/profile':profile,'/api/garden':garden}[req.url]
 if(handler){let body='';for await(const part of req)body+=part;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only/courts',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const rooms=new Map(),seen=new Map(),mails=[]
let last
const find=o=>o&&typeof o==='object'?o.kind==='court'?o:Object.values(o).map(find).find(Boolean):undefined
// Where the ball lies or who holds it, from the plays the pages send.
const ballSpot=()=>!last||waiting(sport,last,(Date.now()-last.at)/1000)?{u:0,v:0}:last.launch?flightOf(sport,last.launch).at((Date.now()-last.at)/1000):where(last.by>1?1:last.by)
function relay(ws){
 let room
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){room=m.topic;if(!rooms.has(room))rooms.set(room,new Set());rooms.get(room).add(ws)}
  if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  if(m.event!=='broadcast')return
  if(m.payload.event==='pose')seen.set(m.payload.payload.role,m.payload.payload)
  if(raw.includes('"court"')){mails.push(raw.length);const play=find(m)?.play;if(play&&play.seq>=(last?.seq??0))last=play}
  for(const other of rooms.get(m.topic)??[])if(other!==ws)try{other.send(raw)}catch{ /* That page has left. */ }
 })
 ws.onClose(()=>rooms.get(room)?.delete(ws))
}
async function enter(role){
 const phone=role===1,context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone}),page=await context.newPage()
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(role+' '+e.message))
 await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','low'))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.routeWebSocket('**',relay)
 await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]')
 await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible')
 return {page,label:text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text),shot:name=>page.screenshot({path:'.local-only/courts/'+sport+'-'+name+(phone?'-390':'-1280')+'.png'})}
}
const names={tennis:'테니스 치기',hoops:'농구하기',futsal:'풋살하기'}
const board=p=>p.page.evaluate(()=>document.querySelector('#courtBoard')?.textContent??'')
const where=role=>local(court,seen.get(role))
// Walks with the keys to a spot in court metres; which key goes where depends on the view.
async function walk(p,role,to,back,within=.5,most=6000){
 const end=Date.now()+most,side=role?1:-1;let held=[]
 while(Date.now()<end){
  const at=where(role),u=to.u-at.u,v=to.v-at.v
  if(Math.hypot(u,v)<within)break
  const [x,z]=back?[-side*v,side*u]:[u,v],keys=[...Math.abs(x)>.3?[x>0?'KeyD':'KeyA']:[],...Math.abs(z)>.3?[z>0?'KeyS':'KeyW']:[]]
  for(const k of held)if(!keys.includes(k))await p.page.keyboard.up(k)
  for(const k of keys)if(!held.includes(k))await p.page.keyboard.down(k)
  held=keys;await p.page.waitForTimeout(80)
 }
 for(const k of held)await p.page.keyboard.up(k)
}
try{
 const two=await Promise.all([enter(0),enter(1)]),[a,b]=two
 await Promise.all(two.map(p=>p.label(names[sport])));await Promise.all(two.map(p=>p.shot('before')))
 await a.page.click('#use');await a.page.waitForSelector('#courtBoard:not([hidden])')
 await a.page.waitForTimeout(2500);const alone=await board(a);await a.shot('alone')
 await b.page.click('#use');await b.page.waitForSelector('#courtBoard:not([hidden])')
 await a.page.waitForFunction(was=>document.querySelector('#courtBoard').textContent!==was,alone)
 await a.page.waitForTimeout(2000);const [one,other]=[await board(a),await board(b)]
 assert.equal(one,other);console.log('alone:',alone,'| together:',one)
 // West plays a ball that a still friend does not answer: both count the point.
 const score=text=>text.replace(/^\D*/,'').slice(0,5)
 if(sport==='tennis'){
  for(let i=0;i<6&&score(await board(a))===score(one);i++){if((await a.page.textContent('#use')).includes('서브'))await a.page.keyboard.press('KeyF');await a.page.waitForTimeout(700);if(i<2)await Promise.all(two.map(p=>p.shot('rally'+i)));await a.page.waitForTimeout(1500)}
 }else for(let i=0;i<5&&score(await board(a))===score(one);i++){
  // To the ball, or to the friend who picked it up, and take it.
  for(let n=0;n<12&&!(await a.page.textContent('#use')).includes('꾹');n++){await walk(a,0,ballSpot(),false,last&&!last.launch&&last.by===1?1.2:.5,1500);await a.page.keyboard.press('KeyF');await a.page.waitForTimeout(350)}
  if(!i)await Promise.all(two.map(p=>p.shot('ball')))
  await walk(a,0,sport==='hoops'?{u:5.2,v:-.9}:{u:futsal.long-2.35,v:-1.2},false,.3);await a.page.keyboard.press('KeyD')
  await a.page.keyboard.down('KeyF');await a.page.waitForTimeout(540);await a.page.keyboard.up('KeyF');await a.page.waitForTimeout(500)
  await Promise.all(two.map(p=>p.shot('shot'+i)));await a.page.waitForTimeout(3200)
 }
 await a.page.waitForTimeout(400);const [x,y]=[await board(a),await board(b)];console.log(x,'|',y);assert.equal(x,y,'one score');assert.notEqual(score(x),score(one),'a point was counted')
 // The friend walks away through the gate or is gone: the islander steps in again.
 await b.page.close();await a.page.waitForFunction(names=>document.querySelector('#courtBoard').textContent.startsWith(names),alone.slice(0,6),{timeout:60000});await a.shot('left')
 assert.deepEqual(errors,[]);console.log('PASS',sport,'one ball and one score on two pages;',mails.length,'court messages of',Math.round(mails.reduce((n,m)=>n+m,0)/mails.length),'characters')
}finally{await browser.close();server.close()}
