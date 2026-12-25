import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import cards from '../api/cards.js'
import world from '../api/world.js'
import {invitation} from '../server/world-membership.js'
const key='a'.repeat(64)
process.env.ISLAND_PASS='isolated-test-legacy-password'
process.env.ISLAND_SAVE_PREVIEW_KEY=key
process.env.VERCEL_ENV='test'
process.env.ISLAND_WORLD_PILOT='1'
process.env.ISLAND_WORLD_JWT_SECRET='local-only-world-mock-key-do-not-use'
const rows=new Map(),leases=new Map(),gardenRows=new Map()
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,opt)=>{
 const p=JSON.parse(opt.body),w=p.world_id??'legacy',lk=w+':'+p.player
 if(url.endsWith('/rpc/island_world_lease_v1')){
  const old=leases.get(lk),matching=old===p.session_id
  if(p.operation==='release'){if(matching)leases.set(lk,'released');return Response.json({ok:true})}
  const ok=matching||p.operation==='claim'&&!old
  if(ok)leases.set(lk,p.session_id)
  return Response.json({ok})
 }
 if(url.endsWith('/rpc/island_garden_v1')){
  const old=gardenRows.get('legacy')
  if(p.command.op==='seed'&&!old)gardenRows.set('legacy',p.command.plots)
  const plots=gardenRows.get('legacy')??null
  return Response.json({revision:plots?1:0,now:Date.now(),plots,changed:p.command.op==='seed'&&!old,receipts:[0,0,0]})
 }
 if(url.endsWith('/rpc/island_world_profile_v1')&&leases.get(lk)!==p.session_id)return new Response(null,{status:403})
 assert.ok(url.endsWith('/rpc/island_world_profile_v1')||url.endsWith('/rpc/island_profile_v1'))
 const id=w+':'+(p.slot??p.player),old=rows.get(id)??{revision:0,state:null}
 if(p.expected_revision===null)return Response.json(old)
 if(p.expected_revision!==old.revision)return Response.json({conflict:true})
 rows.set(id,{revision:old.revision+1,state:p.new_state})
 return Response.json({revision:old.revision+1})
}
const handlers={'/api/game':game,'/api/profile':profile,'/api/garden':garden,'/api/cards':cards,'/api/world':world}
const server=createServer(async(req,res)=>{
 try{
  const handler=handlers[req.url]
  if(handler){let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return await handler(req,res)}
  res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
 }catch{res.statusCode=500;res.end()}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
await mkdir('.local-only',{recursive:true})
try{
 for(const [id,role,width,height] of [['gang-park-park-min',0,1280,720],['hyoseon-hyerin',2,390,844],['kkuik',0,1280,720]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<500})
  const page=await context.newPage(),errors=[],joins=[]
  await page.addInitScript(()=>{try{localStorage.setItem('kkuik.menu.pinned','1')}catch{}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort())
  await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{
   const msg=JSON.parse(String(raw))
   if(msg.event==='phx_join')joins.push(msg)
   if(['phx_join','heartbeat'].includes(msg.event))ws.send(JSON.stringify({topic:msg.topic,event:'phx_reply',ref:msg.ref,payload:{status:'ok',response:{}}}))
  }))
  await page.goto(base)
  if(id!=='kkuik')await page.locator('input[name=world][value="'+id+'"]').waitFor({state:'attached'})
  await page.waitForFunction(()=>!document.querySelector('input[value="gang-park-park-min"]').disabled)
  await page.screenshot({path:'.local-only/world-picker-'+width+'.png'})
  if(id!=='kkuik')await page.locator('input[name=world][value="'+id+'"]').locator('..').click()
  await page.fill('#pass',id==='kkuik'?process.env.ISLAND_PASS:invitation(key,'test',id,role))
  await page.click('#login button[type=submit]')
  await page.waitForSelector('#mode:visible')
  await page.selectOption('#mode',String(role))
  await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  assert.equal(await page.locator('body').getAttribute('data-world'),id)
  await page.waitForFunction(()=>document.body.classList.contains('online'),{timeout:120000})
  await page.waitForTimeout(1200)
  if(id!=='kkuik'){
   assert.equal(joins.length,1)
   assert.equal(joins[0].topic,'realtime:island-world:test:'+id)
   assert.equal(joins[0].payload.config.private,true)
   assert.ok(joins[0].payload.access_token)
   const keyName=await page.evaluate(()=>Object.keys(localStorage).find(k=>k.includes('profile.v1.')))
   assert.ok(keyName?.startsWith('kkuik.world.'+id+'.seat.'+role+'.'))
   const residents=page.locator('#residents')
   await residents.click({timeout:15000})
   await page.waitForSelector('#neighborPanel:visible')
   assert.equal(await page.locator('#neighborPanel .neighborList li').count(),5)
   await page.screenshot({path:'.local-only/world-actual-'+id+'.png'})
  }else{
   assert.ok(joins.length>=1)
   assert.ok(joins.every(j=>j.payload.config.private===false))
  }
  assert.deepEqual(errors,[])
  console.log('PASS actual entry and isolated mocked socket',id,width,height,joins.length)
  await context.close()
 }
}finally{await browser.close();await new Promise(ok=>server.close(ok));globalThis.fetch=originalFetch}