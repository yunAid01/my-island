// Local five-context proof only. Runs the real private preview renderer/server
// with generated credentials; no provider traffic and no production game route.
import assert from 'node:assert/strict'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(check,description,ms=45000){
 const end=Date.now()+ms
 while(Date.now()<end){const result=await check();if(result)return result;await wait(150)}
 throw Error('Timed out: '+description)
}
const seats=['jiwon','yejin','taeyoung','beomjin','seoyeon']
async function enter(browser,url,entry,role){
 const context=await browser.newContext({viewport:{width:390,height:500},deviceScaleFactor:1})
 try{
  await context.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue({
   headers:{...route.request().headers(),...(route.request().url().endsWith('/entry.js')?{Authorization:'Bearer '+entry.ticket.token}:{})}
  }):route.abort())
  const page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url,{timeout:45000})
  await page.waitForFunction(()=>window.pilot,{},{timeout:45000})
  assert.equal(await page.evaluate(ticket=>window.pilot.open(ticket),entry.ticket),true)
  assert.equal(entry.ticket.role,role)
  return {...entry,context,page,errors}
 }catch(e){await context.close().catch(()=>{});throw e}
}
export async function checkFiveBrowsers({browser,url,join,watcher,broker,authority,acks,out,wire=false,mixed=null}){
 const players=[]
 let other
 try{
  // Enter sequentially to bound startup GPU/memory peaks but retain every
  // context; all five render and communicate throughout the assertions.
  const order=mixed===null?[0,1,2,3,4]:process.env.ACCOUNT_BROWSER_MIXED_LAST==='1'?[...[0,1,2,3,4].filter(n=>n!==mixed),mixed]:[mixed,...[0,1,2,3,4].filter(n=>n!==mixed)]
  for(const role of order){
   const entry=role===0&&watcher?watcher:await join(seats[role])
   players.push(await enter(browser,url,entry,role))
   console.log('Opened browser seat',role,await players.at(-1).page.evaluate(()=>({visibility:document.visibilityState,scene:!!document.querySelector('canvas')})))
  }
  players.sort((a,b)=>a.ticket.role-b.ticket.role)
  const peers=p=>broker.snapshot(p.header)?.peers??[]
  const expected=p=>[0,1,2,3,4].filter(n=>n!==p.ticket.role)
  try{await until(()=>players.every(p=>peers(p).length===4),'all five live seats in each snapshot')}
  catch(e){
   console.log('Seat snapshots',JSON.stringify(players.map(p=>({role:p.ticket.role,lease:!!broker.snapshot(p.header),peers:peers(p).map(q=>q.role),errors:p.errors.length}))))
   for(const p of players)console.log('Seat status',p.ticket.role,await p.page.getByRole('status').getAttribute('data-failure',{timeout:2000}).catch(()=>'<unresponsive>'))
   throw e
  }
  console.log('All five snapshots stable')
  if(mixed!==null){const status=players[mixed].page.getByRole('status');await until(()=>status.getAttribute('data-first-frame-at'),'rendered seat first frame');console.log('Rendered seat timing',mixed,await status.getAttribute('data-mounted-at'),await status.getAttribute('data-first-frame-at'))}
  for(const p of players){
   assert.deepEqual(peers(p).map(q=>q.role),expected(p))
   await p.page.getByText('서버 이동 검수 · 5 / 5명 표시').waitFor({timeout:45000})
  }
  const baseline=authority.stats().writes
  for(const [i,p] of players.entries()){
   const auth='Bearer '+p.ticket.token
   const initial=await authority.move(auth,{op:'read'})
   assert.equal(initial.status,200)
   const key=i<2?'ArrowRight':'ArrowLeft'
   await p.page.keyboard.down(key);await wait(500);await p.page.keyboard.up(key)
   const confirmed=await until(async()=>{
    const r=await authority.move(auth,{op:'read'})
    return r.status===200&&Math.abs(r.data.x-initial.data.x)>.08&&r.data
   },'accepted direction from seat '+i)
   // Wait until accepted final coordinates are present in all four other
   // snapshots rather than comparing a transient packet during movement.
   await wait(500)
   const final=await authority.move(auth,{op:'read'})
   assert.equal(final.status,200)
   assert.ok(Math.abs(confirmed.x-initial.data.x)>.08)
   await until(()=>players.filter(q=>q!==p).every(q=>{
    const sample=peers(q).find(e=>e.role===i)?.body
    return sample&&Math.abs(sample.x-final.data.x)<.0001&&Math.abs(sample.z-final.data.z)<.0001
   }),'server position converges to all peers for seat '+i)
  }
  assert.equal(authority.stats().writes,baseline,'movement never writes profile or world state')
  await players[4].page.getByRole('button',{name:'인사',exact:true}).click()
  await until(()=>new Set(acks.filter(e=>e.sender===4&&e.wave).map(e=>e.receiver)).size===4,'wave acknowledged by all four receivers')
  other=await join('hyoseon','janghowon')
  const foreign=await authority.move('Bearer '+other.ticket.token,{op:'read'})
  assert.equal(foreign.status,200)
  const body={zone:foreign.data.region,seed:foreign.data.seed,x:foreign.data.x,y:foreign.data.y,z:foreign.data.z,yaw:foreign.data.yaw,wave:true,action:'',age:0}
  await until(()=>broker.publish(other.header,{serial:1,body},true)==='accepted','foreign world publish')
  assert.equal(broker.snapshot(other.header).peers.length,0)
  assert.ok(players.every(p=>peers(p).length===4))
  assert.equal(acks.filter(e=>e.sender===other.ticket.role&&e.wave).length,0,'foreign wave never delivered')
  for(const p of players){
   assert.equal(await p.page.evaluate(()=>localStorage.length+sessionStorage.length),0)
   assert.deepEqual(p.errors,[])
  }
  if(!wire)await players[mixed??0].page.screenshot({path:out+(mixed===null?'/five-live.png':'/mixed-'+mixed+'.png')})
  await players[4].page.getByRole('button',{name:'나가기',exact:true}).click()
  await until(()=>players.slice(0,4).every(p=>!peers(p).some(q=>q.role===4)),'five seat release propagated')
  assert.equal(await players[4].page.locator('.account-preview-runtime').count(),0)
  assert.equal(broker.snapshot(players[4].header),null)
  console.log('PASS five simultaneous '+(mixed!==null?'mixed (one renderer) ':wire?'network-only ':'rendered ')+'browser contexts; all-to-all server-confirmed movement, 4 wave ACKs, foreign world isolation, release, zero movement writes')
 }finally{
  if(other){await authority.release('Bearer '+other.ticket.token);broker.release(other.header)}
  for(const p of players){
   await p.page.evaluate(()=>window.pilot.stop()).catch(()=>{})
   await p.context.close().catch(()=>{})
  }
 }
}
