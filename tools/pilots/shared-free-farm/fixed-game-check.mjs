import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {commonFarm} from '../../../server/common-farm-transaction.js'
import {legacyFixedStatus} from '../../../server/legacy-fixed-status.js'
import {personalFarmView} from '../../../server/personal-farm-view.js'
import {unpack,pack} from '../../../server/village-rows.js'
import {settlement} from '../../../src/world/land/settlement.ts'

let html=await readFile('web/index.html','utf8')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
 const art=await readFile('web/'+file,'utf8')
 html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
const main=await readFile('src/main.ts','utf8')
const hook="window.fixedReview={move:()=>{players[active].root.position.set(-17.5,0,10.26);players[active].root.rotation.y=0}};renderer.setAnimationLoop(frame)"
const bundle=(await build({stdin:{contents:main.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})).outputFiles[0].text
const beds=crop=>[{dug:true,crop,watered:-1},...Array.from({length:3},()=>({dug:false,crop:-1,watered:-1}))]
const legacy=crop=>({revision:1,plots:beds(crop),receipts:[[0,0,0],[0,0,0]]})
const ownerFarm=legacy(0)
function fresh(role,crop){
 const home=settlement(null);home.can=true;home.seeds=[3,3,3,3];home.plots.splice(0,4,...beds(crop))
 return {version:1,role,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0},receipts:[0,0,0]}
}
const rows=[0,1].map(slot=>({revision:1,state:pack(slot,{owner:{revision:1,state:fresh(slot,0)},visitor:{revision:1,state:fresh(slot,1)},letters:[],farm:slot===0?legacy(1):null},1)}))
let field={revision:0,state:null},now=1
const readRow=async slot=>unpack(slot,rows[slot])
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
function farmReply(farm,seat,changed=false){return {plots:farm.plots,revision:farm.revision,now,changed,receipts:farm.receipts[seat]}}
function drain(farm,seat,cmd){
 const p=farm.plots[cmd.index];let changed=false
 if(p&&cmd.expected&&['dug','crop','watered'].every(k=>p[k]===cmd.expected[k])){
  if(cmd.op==='water'&&p.crop>=0&&p.watered<0){p.watered=now+900;changed=true}
  if(cmd.op==='harvest'&&p.crop>=0&&p.watered>=0&&now-p.watered>=[45000,75000,120000][p.crop]){
   farm.receipts[seat][p.crop]++;farm.plots[cmd.index]={dug:false,crop:-1,watered:-1};changed=true
  }
 }
 if(changed)farm.revision++
 return farmReply(farm,seat,changed)
}
const server=createServer(async(req,res)=>{
 const send=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value))}
 const chunks=[];for await(const chunk of req)chunks.push(chunk)
 const raw=Buffer.concat(chunks).toString()
 if(req.url==='/api/game'){
  const role=req.headers['x-island-role']
  if(role==='choose')return send({group:raw.includes('qa-guest')?'guests':'owners'})
  res.setHeader('X-Island-Room','fixed-farm-test')
  res.setHeader('X-Island-Common-Farm','fixed')
  res.setHeader('X-Island-Profile','synthetic-'+role)
  res.setHeader('X-Island-Village','synthetic-'+role)
  res.setHeader('X-Island-Neighbors','fixed-farm-neighbors')
  res.setHeader('Content-Type','text/plain');return res.end(bundle)
 }
 if(req.url==='/api/profile'||req.url==='/api/common-farm'||req.url==='/api/garden'){
  const role=Number(req.headers.authorization?.split('-').at(-1)),slot=role%2
  if(![0,1,2,3].includes(role))return send({},401)
  const command=JSON.parse(raw),identity={player:role,member:null}
  if(req.url==='/api/common-farm'){
   if(command.op==='legacy-status')return send(await legacyFixedStatus(i=>farmReply(ownerFarm,i),readRow,true))
   if(command.op==='personal')return send(await personalFarmView(identity,readRow))
   if(command.op.startsWith('fixed-'))return send(await commonFarm(identity,{...command,op:command.op.slice(6)},storage,now,'fixed'))
   return send({},404)
  }
  if(req.url==='/api/garden'){
   if(role<2)return send(drain(ownerFarm,role,command))
   const village=unpack(0,rows[0]),reply=drain(village.farm,role-2,command)
   if(reply.changed)rows[0]={revision:rows[0].revision+1,state:pack(0,village,rows[0].revision+1)}
   return send(reply)
  }
  const village=unpack(slot,rows[slot]),record=role<2?village.owner:village.visitor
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
 for(const [role,action,oldAction,width,height] of [[0,'갈기','water0',1280,720],[2,'심기','water0',390,844],[1,'물주기','harvest0',1280,720],[3,'수확','harvest0',390,844]]){
  if(role===1)now=151000
  if(role===3)now=302000
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390})
  try{
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
   await page.routeWebSocket('**/*',ws=>ws.onMessage(raw=>{
    const m=JSON.parse(raw)
    if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
   }))
   await page.goto(base+'/?commonFarm=1&fixedFarm=1');await page.fill('#pass',role>=2?'qa-guest':'qa-owner')
   await page.click('#login button[type=submit]');await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
   await page.waitForSelector('#game:visible',{timeout:120000})
   await page.evaluate(()=>window.fixedReview.move())
   await page.locator('#tools').click();await page.getByRole('button',{name:'네 명 공동 풍차밭 (검수)'}).click()
   const dialog=page.locator('#fixed-farm-pilot')
   const prior=field.revision
   await dialog.locator('div').filter({hasText:'1번 ·'}).getByRole('button',{name:action,exact:true}).click()
   for(let i=0;i<100&&field.revision===prior;i++)await page.waitForTimeout(100)
   assert.equal(field.revision,prior+1)
   await dialog.getByRole('button',{name:'기존 풍차밭 물주기·수확하기'}).click()
   await page.locator('#studio [data-job='+oldAction+']').click()
   // Wait until legacy action and profile receipt are visible through saved profile.
   for(let i=0;i<120;i++){
    const farm=role<2?ownerFarm:(await readRow(0)).farm
    const record=(await readRow(role%2))[role<2?'owner':'visitor']
    if(oldAction.startsWith('water')?farm.plots[0].watered>=0:
     farm.plots[0].crop===-1&&record.state.receipts[role<2?0:1]===1)break
    await page.waitForTimeout(100)
   }
   const farm=role<2?ownerFarm:(await readRow(0)).farm
   const record=(await readRow(role%2))[role<2?'owner':'visitor']
   assert(oldAction.startsWith('water')?farm.plots[0].watered>=0:farm.plots[0].crop===-1&&record.state.receipts[role<2?0:1]===1)
   assert.deepEqual(errors,[])
   console.log('PASS seat',role,'canonical',action,'legacy',oldAction)
  }finally{await page.close()}
 }
 assert.equal(field.state.plots[0].crop,-1)
 assert.equal((await readRow(0)).visitor.state.home.seeds[0],2)
 assert.equal((await readRow(1)).visitor.state.home.harvested,2)
 const final=await legacyFixedStatus(i=>farmReply(ownerFarm,i),readRow,true)
 assert.equal(final.drained,true)
 console.log('PASS four sequential roles, two legacy groups drained, one canonical harvest and distinct legacy receipts.')
}finally{await browser.close();server.close()}
