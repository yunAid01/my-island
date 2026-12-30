import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
// The fifth present on a phone and on a PC: the miles arrive once, the next
// five stay away for eight hours by the server's clock and then come back.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const field=settlement(null),spot={zone:'home',seed:0,x:-12.65,z:52.4,yaw:Math.PI}
const save=role=>({version:1,role,home:{...settlement(null),presents:0},fish:{},gifts:[0,1,2,3],tool:'',spot})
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
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
async function enter(role){
 const phone=role===1,context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone}),page=await context.newPage()
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(role+' '+e.message))
 await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','low'))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{const m=JSON.parse(raw);if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))}))
 await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]')
 await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 return {page,context,says:text=>page.waitForFunction(t=>document.querySelector('#score').textContent.includes(t),text),shot:name=>page.screenshot({path:'.local-only/present-'+name+'.png'})}
}
// Eight hours pass: every payment moves that far back in the server's own row.
function sleep(){
 const {state}=rows.get(0),data=JSON.parse(inflateRawSync(Buffer.from(state.archiveV1,'base64')))
 data.presents.at=data.presents.at.map(n=>Math.max(0,n-8*3600000));state.archiveV1=deflateRawSync(JSON.stringify(data)).toString('base64')
}
const stored=role=>{const {state}=rows.get(role);return state?.archiveV1?JSON.parse(inflateRawSync(Buffer.from(state.archiveV1,'base64'))).owner.state:state}
try{
 await Promise.all([0,1].map(async role=>{
  const one=await enter(role),size=role?'390':'1280'
  await one.says('4 / 5');const before=stored(role).home.miles;await one.shot('hunt-'+size)
  await one.page.focus('body');await one.page.keyboard.down('ArrowUp')
  await one.says('시간');await one.page.keyboard.up('ArrowUp');await one.shot('paid-'+size)
  assert.match(await one.page.textContent('#note'),/100마일을 받았어/)
  await one.page.waitForTimeout(3000)
  assert.equal(stored(role).home.miles,before+100);assert.equal(stored(role).home.presents,1);assert.deepEqual(stored(role).gifts,[])
  sleep()
  await one.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  // The run carries on a little past the spot, so turn back to meet the new one.
  await one.says(' / 5');await one.page.keyboard.down('ArrowDown')
  await one.says('1 / 5');await one.page.keyboard.up('ArrowDown');await one.shot('again-'+size)
  assert.equal(stored(role).home.miles,before+100)
  await one.context.close()
 }))
 assert.deepEqual(errors,[]);console.log('Presents passed at 1280 and 390.')
}finally{await browser.close();server.close()}
