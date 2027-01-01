import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
// Set the camera up, look through it, shoot, decorate, hang: on a PC and on a phone.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const field=settlement(null),spot={zone:'home',seed:0,x:93.4,z:101.3,yaw:0}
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
// A third argument WIDTHxHEIGHT looks at another screen size.
const other=process.argv[3]?.split('x').map(Number)
async function enter(role){
 const phone=role===1,context=await browser.newContext({viewport:other?{width:other[0],height:other[1]}:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone}),page=await context.newPage()
 page.setDefaultTimeout(20000)
 page.on('pageerror',e=>errors.push(role+' '+e.message))
 await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','low'))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{const m=JSON.parse(raw);if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))}))
 await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]')
 await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 return {page,context,shot:name=>page.screenshot({path:'.local-only/photo-'+name+'.png'})}
}
const only=process.argv[2]
try{
 for(const role of [0,1])if(!only||only===String(role)){
  const one=await enter(role),{page}=one,size=process.argv[3]??(role?'390':'1280')
  await page.waitForTimeout(2500);await one.shot('street-'+size)
  if(!await page.isVisible('#play'))await page.click('#playOrders .title');await page.click('#play');await page.waitForSelector('#setCamera');await one.shot('menu-'+size);await page.click('#setCamera')
  await page.waitForSelector('#photoBar:visible');await page.waitForTimeout(1500);await one.shot('finder-'+size)
  await page.click('#photoShoot');await page.waitForTimeout(700);await one.shot('count-'+size)
  await page.waitForFunction(()=>document.querySelector('#note').textContent.includes('사진첩에 담았어'))
  await page.click('#photoBar >> text=사진첩');await page.waitForSelector('#photoBook .pbGrid img');await one.shot('album-'+size)
  await page.click('#photoBook .pbGrid button');await page.waitForSelector('#photoBook .pbStage canvas');await one.shot('one-'+size)
  await page.click('#photoBook >> text=닫기');await page.click('#photoBar >> text=눈 떼기');await page.waitForTimeout(900);await one.shot('tripod-'+size);await page.waitForFunction(()=>!document.querySelector('#photoBar:not([hidden])'))
  // Into the studio, to the desk on the left, and decorate the photo just taken.
  await page.click('#photoBar >> text=카메라 챙기기',{timeout:900}).catch(()=>{})
  await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('사진관'));await page.click('#use')
  await page.waitForFunction(()=>document.querySelector('#game').dataset.shop==='studio');await page.waitForTimeout(1500);await one.shot('room-'+size)
  await page.focus('body');await page.keyboard.down('ArrowLeft');await page.waitForTimeout(6500);await page.keyboard.up('ArrowLeft');await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('꾸미기'));await page.keyboard.up('ArrowUp');await one.shot('desk-'+size)
  await page.click('#use');await page.click('#photoBook .pbGrid button');await page.click('#photoBook >> text=꾸미기')
  await page.waitForSelector('#photoBook nav');await page.waitForTimeout(700)
  await page.click('#photoBook .pbTray .pic >> nth=1');await page.waitForTimeout(500);await one.shot('frames-'+size)
  await page.click('#photoBook nav >> text=스티커');await page.click('#photoBook .pbTray .pic >> nth=0');await page.waitForTimeout(500);await one.shot('stickers-'+size)
  await page.click('#photoBook nav >> text=글씨');await page.fill('#photoBook .pbTray input','사진관 첫날!');await page.keyboard.press('Enter');await page.waitForTimeout(500);await one.shot('words-'+size)
  await page.click('#photoBook .pbHead >> text=저장');await page.waitForSelector('#photoBook >> text=사진관에 걸기');await page.click('#photoBook >> text=사진관에 걸기');await page.waitForSelector('#photoBook >> text=사진관에서 내리기');await one.shot('done-'+size)
  await page.click('#photoBook >> text=닫기');await page.focus('body');await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('벽에 걸린')||document.querySelector('#use').textContent.includes('찰칵이'),undefined,{timeout:9000}).catch(()=>{});await page.waitForTimeout(700);await page.keyboard.up('ArrowUp');await page.waitForTimeout(800);await one.shot('hung-'+size)
  await one.context.close()
 }
 assert.deepEqual(errors,[]);console.log('Photos passed at 1280 and 390.')
}finally{await browser.close();server.close()}
