import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
// Two friends at the waterpark put their pets on the river rings. Each sees both
// teams drifting on their own screen, then calls the pets back.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const field=settlement(null)
const save=role=>{const p={x:-28.4,z:role?113.6:111.8};return {version:1,role,home:settlement(null),fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:p.x,z:p.z,yaw:0}}}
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
await mkdir('.local-only/tubes',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const rooms=new Map(),seen=new Map()
function relay(ws){
 let room
 ws.onMessage(raw=>{
  const m=JSON.parse(raw)
  if(m.event==='phx_join'){room=m.topic;if(!rooms.has(room))rooms.set(room,new Set());rooms.get(room).add(ws)}
  if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  if(m.event!=='broadcast')return
  if(m.payload.event==='pose')seen.set(m.payload.payload.role,m.payload.payload)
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
 return {page,label:text=>page.waitForFunction(text=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(text)},text),shot:name=>page.screenshot({path:'.local-only/tubes/together-'+name+(phone?'-390':'-1280')+'.png'})}
}
try{
 const two=await Promise.all([enter(0),enter(1)]);const [host,guest]=two.map(p=>p.page)
 const use=(page,text)=>page.waitForFunction(text=>{const u=document.querySelector('#use');if(u.hidden||!u.textContent.includes(text))return false;u.click();return true},text)
 await Promise.all([host,guest].map(p=>p.waitForFunction(()=>/함께 산책 중/.test(document.querySelector('#linkState')?.textContent))))
 await use(host,'펫 튜브 태우기')
 await host.waitForTimeout(350);await two[0].shot('hop')
 await use(guest,'펫 튜브 태우기')
 for(const role of [0,1])for(let n=0;!seen.get(role)?.tubes;n++){assert.ok(n<100,'the other screen hears that the pets are afloat');await host.waitForTimeout(100)}
 await host.waitForTimeout(3000)
 await Promise.all(two.map((p,i)=>p.shot('afloat-'+i)))
 await use(host,'펫 튜브에서 내리기')
 for(let n=0;seen.get(0)?.tubes;n++){assert.ok(n<100,'and that they came back');await host.waitForTimeout(100)}
 await host.waitForTimeout(1500);await two[0].shot('back')
 assert.deepEqual(errors,[]);console.log('two friends saw both teams on the rings')
}finally{await browser.close();server.close()}
