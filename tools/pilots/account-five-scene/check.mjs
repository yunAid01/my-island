// Transient synthetic-only integration test. No stored secrets or deployed endpoints.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareWorlds,serve} from './local.mjs'

if(process.env.VERCEL_ENV)throw Error('Local test only')
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true})
const out='.local-only/five-scene'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const players=[]
let stage='four worlds',browser,host
const post=async(p,path,body)=>fetch(host.url+path,{method:'POST',headers:{Authorization:'Bearer '+p.ticket.token,
 'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error'})
async function until(condition){
 for(let end=Date.now()+55000;Date.now()<end;await wait(350))if(await condition())return
 throw Error('timeout')
}
async function enter(i,worldId='dkrc',role=i){
 const context=await browser.newContext({viewport:i===2?{width:840,height:510}:{width:360,height:514},serviceWorkers:'block'})
 // Bound SwiftShader load. Only frame scheduling changes. Lease, network,
 // movement and snapshot clocks run at their real rates.
 await context.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>setTimeout(()=>raf(fn),1200)
  window.cancelAnimationFrame=clearTimeout
 })
 await context.route('**/*',r=>r.request().url().startsWith(host.url+'/')||r.request().url().startsWith('blob:'+host.url+'/')?r.continue():r.abort())
 const page=await context.newPage(),p={page,context,errors:0,received:0};players.push(p)
 page.on('pageerror',()=>p.errors++)
 page.on('response',r=>{if(r.url()===host.url+'/api/world'&&r.headers()['content-type']?.startsWith('text/javascript')&&r.ok())p.received++})
 stage='form '+(i+1)
 await page.goto(host.url)
 await page.locator('[data-world="dkrc"]').waitFor()
 assert.equal(await page.locator('button[data-world]').count(),4)
 await page.locator('[data-world="'+worldId+'"]').click()
 await page.getByLabel('아이디').fill(f.credentials[i].login)
 await page.getByLabel('암호').fill(f.credentials[i].password)
 const login=page.waitForResponse(r=>r.url()===host.url+'/api/world'&&r.request().method()==='POST')
 await page.getByRole('button',{name:'입장하기'}).click()
 stage='login '+(i+1)
 p.ticket=await (await login).json()
 assert.ok(p.ticket.role===role&&p.ticket.worldId===worldId&&p.ticket.gameReady===false)
 stage='scene '+(i+1)
 await page.waitForFunction(()=>document.querySelector('main canvas')&&window.observation?.frames>1||document.querySelector('output').textContent,null,{polling:500,timeout:70000})
 assert.ok(await page.evaluate(()=>!!window.observation))
 assert.equal(p.received,1)
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 console.log('PASS 3D',worldId,'seat',role+1)
 return p
}
const frame=p=>p.page.evaluate(()=>window.observation)
const full=(data,i)=>data.own.role===i&&data.peers.length===4&&data.drawn.length===5&&
 [0,1,2,3,4].every(role=>data.drawn.some(a=>a.role===role)&&(role===i||data.peers.some(a=>a.role===role)))
async function everyone(check){
 return (await Promise.all(players.map(async(p,i)=>check(await frame(p),i)))).every(Boolean)
}
try{
 await prepareWorlds(f)
 assert.deepEqual(await f.counts(),{assets:9,estates:15,leases:0})
 stage='HTTP gates'
 host=await serve(f)
 const invalid={ticket:{token:'invalid'}}
 assert.equal((await post(invalid,'/api/world',{op:'account-renderer'})).status,401)
 assert.equal((await post(invalid,'/api/profile',{op:'load-existing'})).status,401)
 assert.equal((await post(invalid,'/api/game',{})).status,404)
 if(!process.argv.includes('--db-only')){
  stage='Chromium'
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,headless:true,
   args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
  if(process.argv.includes('--worlds')){
   // All four sessions remain open together, including two equal seat numbers.
   for(const [index,id,role] of [[4,'dkrc',4],[5,'janghowon',2],[7,'healing',2],[0,'boksul',0]]){
    const p=await enter(index,id,role)
    const {state}=await (await post(p,'/api/profile',{op:'load-existing'})).json()
    assert.deepEqual(state.home.plots.flatMap((q,j)=>q.dug?[j]:[]),[players.length-1])
    assert.equal(state.wardrobe.wearing,index===0?1:0)
    assert.equal(state.looks[0],0)
   }
   stage='isolated worlds'
   for(const p of players){
    const r=await post(p,'/api/world',{op:'account-peers'}),data=await r.json()
    assert.ok(r.ok&&data.worldId===p.ticket.worldId&&data.peers.length===0)
    assert.equal((await post(p,'/api/profile',{op:'load-existing',worldId:'dkrc'})).status,400)
   }
   assert.ok(await everyone(d=>d.peers.length===0&&d.drawn.length===1))
   assert.ok(players.every(p=>p.errors===0))
   const who=f.credentials[5]
   const denied=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId:who.login,password:who.password},'192.0.2.8')
   assert.equal(denied.status,401)
   console.log('PASS isolated scenes and existing estates in all four worlds, non-member refused')
  }else{
  for(let i=0;i<5;i++)await enter(i)
  stage='five concurrent scenes'
  await until(()=>everyone(full))
  const fifth=players[4],auth='Bearer '+fifth.ticket.token
  const dup=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId:f.credentials[4].login,password:f.credentials[4].password},'192.0.2.8')
  assert.equal(dup.status,409)
  assert.equal((await post(fifth,'/api/world',{op:'account-peers',worldId:'healing'})).status,400)
  assert.equal((await post(fifth,'/api/movement',{op:'start',x:0})).status,400)
  assert.equal((await post(fifth,'/api/profile',{op:'load'})).status,400)
  stage='server checkpoint convergence'
  const before=(await frame(fifth)).own.body
  await fifth.page.keyboard.down('ArrowDown')
  await wait(650)
  await fifth.page.keyboard.up('ArrowDown')
  const latest=async()=>(await host.move(auth,{op:'read'})).data
  await until(async()=>Math.abs((await latest()).z-before.z)>.08)
  await until(async()=>{
   const point=await latest()
   return everyone((data,i)=>full(data,i)&&data.drawn.some(q=>q.role===4&&Math.hypot(q.x-point.x,q.z-point.z)<.09)&&
    (i===4||data.peers.some(q=>q.role===4&&q.serial===point.checkpointRevision)))
  })
  assert.ok(players.every(p=>p.errors===0))
  console.log('PASS five live contexts, four peers per scene, fifth moved on all five, duplicate and wrong scope rejected')
  stage='capture'
  for(const i of [2,4])await players[i].page.screenshot({path:out+(i===4?'/mobile.png':'/desktop.png')})
  stage='exit'
  const gone=fifth.page.waitForResponse(r=>r.url()===host.url+'/api/world'&&r.request().postDataJSON()?.op==='account-release')
  await fifth.page.getByRole('button',{name:'나가기'}).click()
  assert.ok((await gone).ok())
  await until(async()=>(await Promise.all(players.slice(0,4).map(frame))).every(d=>d.peers.length===3&&d.drawn.length===4&&!d.drawn.some(q=>q.role===4)))
  assert.equal((await post(fifth,'/api/world',{op:'account-renderer'})).status,401)
  assert.ok([401,403].includes((await post(fifth,'/api/movement',{op:'read'})).status))
  console.log('PASS departure removed actor on all four screens, revoked session rejected')
  }
 }
}catch(error){
 for(const p of players)console.log('Context',p.received,p.errors,await p.page.evaluate(()=>[window.observation?.frames,window.observation?.peers.length,document.querySelector('[role=status]')?.textContent?.slice(0,30)]).catch(()=>null))
 console.error('FAIL at',stage,error.name,error.code==='ERR_ASSERTION'?error.stack.split('\n').find(s=>s.includes('check.mjs'))?.split('check.mjs').at(-1):'')
 process.exitCode=1
}finally{
 await browser?.close()
 await host?.close()
 for(const p of players)if(p.ticket?.token)await f.adapter.session({op:'account-release'},'Bearer '+p.ticket.token).catch(()=>{})
 const counts=await f.counts()
 console.log('Final aggregates',counts)
 await f.close()
 assert.equal(counts.leases,0)
}
