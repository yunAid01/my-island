import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {commonFarm} from '../../../server/common-farm-transaction.js'
import {unpack,pack} from '../../../server/village-rows.js'
import {settlement} from '../../../src/world/land/settlement.ts'

let html=await readFile('web/index.html','utf8')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
 const art=await readFile('web/'+file,'utf8')
 html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
const main=await readFile('src/main.ts','utf8')
const hook="window.commonReview={move:()=>{players[active].root.position.set(-30,0,-40.25);players[active].root.rotation.y=0}};renderer.setAnimationLoop(frame)"
const bundle=(await build({stdin:{contents:main.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})).outputFiles[0].text
function fresh(role){
 const home=settlement(null);home.can=true;home.seeds=[3,3,3,3]
 return {version:1,role,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
}
const rows=[0,1].map(slot=>({revision:1,state:pack(slot,{owner:{revision:1,state:fresh(slot)},visitor:{revision:1,state:fresh(slot)},letters:[],farm:null},1)}))
let field={revision:0,state:null},now=1
const storage={
 async read(id){return structuredClone({field,profile:rows[id.player%2]})},
 async write(id,cmd){
  const slot=id.player%2
  if(cmd.expectedField!==field.revision||cmd.expectedProfile!==rows[slot].revision)return {conflict:true}
  const revision=field.revision+1,profileRevision=rows[slot].revision+1
  field={revision,state:structuredClone(cmd.newField)};rows[slot]={revision:profileRevision,state:structuredClone(cmd.newProfile)}
  return {revision,profileRevision}
 }
}
const server=createServer(async(req,res)=>{
 const send=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value))}
 if(req.url==='/api/game'){
  const role=req.headers['x-island-role']
  if(role==='choose')return send({group:'owners'})
  res.setHeader('X-Island-Room','common-farm-test')
  res.setHeader('X-Island-Common-Farm','free')
  res.setHeader('X-Island-Profile','synthetic-'+role)
  res.setHeader('Content-Type','text/plain');return res.end(bundle)
 }
 if(req.url==='/api/profile'||req.url==='/api/common-farm'||req.url==='/api/garden'){
  const role=Number(req.headers.authorization?.split('-').at(-1)),slot=role%2
  if(![0,1].includes(role))return send({},401)
  const chunks=[];for await(const chunk of req)chunks.push(chunk)
  const command=JSON.parse(Buffer.concat(chunks))
  if(req.url==='/api/common-farm')return send(await commonFarm({player:role,member:null},command,storage,now))
  if(req.url==='/api/garden')return send({revision:0,now,plots:null,changed:false,receipts:[0,0,0]})
  const village=unpack(slot,rows[slot]),record=village.owner
  if(command.op==='load')return send(record)
  if(command.op==='save'&&command.revision===record.revision){
   record.state=command.state;record.revision++
   rows[slot]={revision:rows[slot].revision+1,state:pack(slot,village,rows[slot].revision+1)}
   return send({revision:record.revision})
  }
  return send({},409)
 }
 res.setHeader('Content-Type','text/html');res.end(html)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const pages=[]
 for(const [role,width,height] of [['0',1280,720],['1',390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390})
  pages.push(page)
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.routeWebSocket('**/*',ws=>ws.onMessage(raw=>{
   const m=JSON.parse(raw)
   if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
  }))
  await page.goto(base+'/?commonFarm=1');await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode',role);await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.evaluate(()=>window.commonReview.move())
  await page.locator('#tools').click()
  await page.getByRole('button',{name:'공동 밭 (검수)'}).click()
  await page.getByRole('button',{name:'공동 밭 갈기'}).waitFor()
 }
 const [a,b]=pages
 await a.getByRole('button',{name:'공동 밭 갈기'}).click()
 await b.getByRole('button',{name:'씨앗 심기'}).click()
 await a.getByRole('button',{name:/물주기/}).click()
 now=151000
 await b.getByRole('button',{name:'수확',exact:true}).click()
 await a.getByRole('button',{name:'개인 밭으로 돌아가기'}).click()
 assert.equal(field.state.plots[0].crop,-1)
 assert.equal(unpack(1,rows[1]).owner.state.home.harvested,1)
 console.log('PASS: actual game common-farm panel, two independent synthetic sessions.')
}finally{await browser.close();server.close()}
