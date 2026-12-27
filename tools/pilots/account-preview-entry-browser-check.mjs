import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {randomBytes,randomUUID} from 'node:crypto'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {syntheticRegistry,createAdmission} from './account-admission/admission.mjs'
import {memoryRateLimit} from './account-admission/rate-limit.mjs'
import {syntheticPresence} from './account-admission/presence.mjs'
import {localWorldTransport} from './world-presence-transport.mjs'
import {issueAccountPreview,verifyAccountPreview} from '../../server/account-preview-token.js'
import {checkFiveBrowsers} from './account-five-browser-check.mjs'

const authority=process.env.AUTHORITY_DB?await (await import('./account-authoritative-entry-db.mjs')).authorityFixture(process.env.AUTHORITY_DB):null
const wire=process.env.ACCOUNT_BROWSER_WIRE==='1',mixed=process.env.ACCOUNT_BROWSER_MIXED===undefined?null:Number(process.env.ACCOUNT_BROWSER_MIXED)
const {outputFiles}=await build({entryPoints:[wire?'tools/pilots/account-five-wire-page.ts':authority?'tools/pilots/account-authoritative-entry-page.ts':'tools/pilots/account-preview-entry-page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const mixedWire=mixed===null?null:await build({entryPoints:['tools/pilots/account-five-wire-page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const five=process.env.ACCOUNT_BROWSER_FIVE==='1'
if((five&&!authority)||(wire&&!five)||(mixed!==null&&(!five||wire||!Number.isInteger(mixed)||mixed<0||mixed>4)))throw Error('Five-seat browser proof requires AUTHORITY_DB')
const {records,passwords}=await syntheticRegistry()
const admission=await createAdmission({records,limiter:memoryRateLimit({accountMax:30,clientMax:60})})
const broker=localWorldTransport(syntheticPresence(admission),{limit:{rate:35,capacity:40,monthly:10000},identity:h=>admission.verify(h)?.accountId})
const config={mode:'preview',origin:'https://synthetic-preview.invalid',signingKey:randomBytes(32).toString('hex')}
const local=new Map()
async function join(accountId,worldId='dkrc'){
 const result=await admission.login({accountId,worldId,password:passwords.get(accountId)},randomUUID())
 assert.equal(result.status,200)
 const header='Bearer '+result.token,lease=broker.claim(header)
 assert.ok(lease)
 const member={accountId:randomUUID(),worldId,role:lease.role,generation:lease.generation,expires:Date.now()+900000,nonce:randomUUID()}
 const real=authority?await authority.enter(accountId,worldId):null
 const m=real?.member??member,token=real?.ticket.token??issueAccountPreview(config,member)
 assert.equal(m.role,lease.role);assert.equal(m.generation,lease.generation)
 const ticket=real?.ticket??{token,worldId,role:m.role,generation:m.generation,expires:m.expires,gameReady:false}
 local.set(m.nonce,{header,lease,auth:'Bearer '+ticket.token})
 return {header,ticket}
}
const verify=h=>authority?authority.verify(h):verifyAccountPreview(h,config)
const watcher=five?null:await join('jiwon'),acks=[]
const server=createServer(async(req,res)=>{
 const send=(status,type,content)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(content)}
 if(req.method==='GET'&&req.url==='/')return send(200,'text/html','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{margin:0}</style><main></main><script type=module src=/entry.js></script>')
 // This loopback test fixture serves code only after its synthetic server checks
 // a trusted ticket from the test harness; production public loader is unchanged.
 if(req.method==='GET'&&req.url==='/entry.js'){
  const m=verify(req.headers.authorization)
  return m&&local.has(m.nonce)?send(200,'text/javascript',mixedWire&&m.role!==mixed?mixedWire.outputFiles[0].contents:outputFiles[0].contents):send(401,'text/plain','Denied')
 }
 if(req.method!=='POST'||req.url!=='/pilot')return send(404,'text/plain','Not found')
 const m=verify(req.headers.authorization),entry=m&&local.get(m.nonce)
 if(!entry||m.role!==entry.lease.role||m.generation!==entry.lease.generation)return send(401,'text/plain','Denied')
 try{
  const parts=[];let bytes=0
  for await(const chunk of req){bytes+=chunk.length;if(bytes>4096)throw Error('Oversize');parts.push(chunk)}
  const {op,value}=JSON.parse(Buffer.concat(parts)),h=entry.header
  const auth=entry.auth
  const result=await ({open:async()=>({mode:authority?'authoritative-account-preview':'read-only-account-preview',budgetVerified:true,lease:broker.renew(h),profile:authority?await authority.profile(auth):{worldId:m.worldId,revision:1,state:{}},avatar:'seoyeon'}),
   snapshot:()=>broker.snapshot(h),publish:async()=>{
    if(!authority)return broker.publish(h,value.packet,value.essential)
    const r=await authority.move(auth,{op:'read'})
    if(r.status===409&&r.data?.error==='busy')return 'retry'
    if(r.status!==200){if(five)console.log('Publish authority refused',m.role,r.status,r.data?.error);return 'blocked'}
    const p=r.data,b=value.packet.body
    // Only server-confirmed foot coordinates enter the public presence packet.
    // The read-only home preview never trusts a client action as a mutation.
    const delivered=broker.publish(h,{serial:value.packet.serial,body:{zone:p.region,seed:p.seed,x:p.x,y:p.y,z:p.z,yaw:p.yaw,wave:b.wave===true,action:'',age:0,avatar:'seoyeon'}},value.essential)
    if(five&&delivered==='blocked')console.log('Broker publish blocked',m.role,value.packet.serial);return delivered
   },movement:()=>authority?.move(auth,value),renew:async()=>{const at=Date.now(),before=broker.snapshot(h)?.until;if(authority&&!(await authority.renew(auth))?.ok){if(five)console.log('Authority lease renew refused',m.role);return null}const renewed=broker.renew(h);if(five&&(process.env.ACCOUNT_BROWSER_DEBUG==='1'||!renewed))console.log('Lease renew',m.role,{startRemainingMs:before?before-at:null,responseMs:Date.now()-at,newRemainingMs:renewed?renewed.until-Date.now():null});return renewed},release:async()=>{if(authority)await authority.release(auth);return broker.release(h)},
   events:()=>broker.pending(h),ack:()=>{const ok=broker.ack(h,value);if(ok&&five)acks.push({receiver:m.role,sender:value.role,wave:value.body.wave});return ok}})[op]?.()
  if(result===undefined)return send(400,'text/plain','Denied')
  send(200,'application/json',JSON.stringify(result))
 }catch{return send(400,'text/plain','Denied')}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,out='.local-only/'+(authority?'account-authoritative-entry':'account-preview-entry')
await mkdir(out,{recursive:true})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(check,timeout=12000){
 const end=Date.now()+timeout
 while(Date.now()<end){const v=check();if(v)return v;await wait(100)}
 throw Error('Condition timed out')
}
let browser,watchSerial=1
let watching=false
const watchTimer=five?undefined:setInterval(async()=>{if(watching)return;watching=true;try{
 broker.renew(watcher.header)
 if(authority)await authority.renew('Bearer '+watcher.ticket.token)
 const r=authority?await authority.move('Bearer '+watcher.ticket.token,{op:'read'}):null
 const p=r?.data??{x:-3,y:0,z:1.6,yaw:0}
 if(broker.publish(watcher.header,{serial:watchSerial,body:{zone:'home',seed:0,x:p.x,y:p.y,z:p.z,yaw:p.yaw,wave:false,action:'',age:0}},false)==='accepted')watchSerial++
 }finally{watching=false}},1000)
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 assert.equal((await fetch(url+'/entry.js')).status,401)
 if(five)await checkFiveBrowsers({browser,url,join,watcher,broker,authority,acks,out,wire,mixed})
 else for(const width of [1280,390]){
  const {ticket}=await join('seoyeon')
  const context=await browser.newContext({viewport:{width,height:width===390?844:720},hasTouch:width===390})
  await context.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue({headers:{...route.request().headers(),...(route.request().url().endsWith('/entry.js')?{Authorization:'Bearer '+ticket.token}:{})}}):route.abort())
  const page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.waitForFunction(()=>window.pilot)
  assert.equal(await page.evaluate(ticket=>window.pilot.open(ticket),ticket),true)
  const read=()=>broker.snapshot(watcher.header)?.peers.find(p=>p.role===4)
  await until(()=>read())
  await page.getByText((authority?'서버 이동 검수':'읽기 전용 검수')+' · 2 / 5명 표시').waitFor()
  const before=read().body.x,beforeWrites=authority?.stats().writes
  if(width===1280){
   await page.keyboard.down('ArrowLeft');await wait(650);await page.keyboard.up('ArrowLeft')
  }else{
   const pad=page.getByLabel('이동 조이스틱'),box=await pad.boundingBox()
   const cdp=await context.newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+10,y:box.y+box.height/2}]})
   await wait(700)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const moved=await until(()=>read()?.body.x<before-.1&&read())
  assert.equal(moved.role,4)
  if(authority){
   await wait(400)
   const confirmed=await authority.move('Bearer '+ticket.token,{op:'read'})
   assert.equal(confirmed.status,200)
   // Movement samples are coalesced, so the peer's first changed sample may
   // precede the last accepted step. Require final convergence, not simultaneity.
   await until(()=>Math.abs((read()?.body.x??999)-confirmed.data.x)<.0001)
   assert.equal(confirmed.data.region,'home')
   assert.equal((await authority.move('Bearer '+ticket.token,{op:'move',sequence:confirmed.data.nextSequence,dx:1,dz:0,x:999})).status,400)
   assert.equal(authority.stats().writes,beforeWrites,'walking must not write profile or world')
  }
  await page.getByRole('button',{name:'인사',exact:true}).click()
  await until(()=>broker.pending(watcher.header).some(p=>p.role===4&&p.body.wave))
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0)
  assert.ok(!(await page.locator('body').innerText()).includes(ticket.token))
  await page.screenshot({path:out+'/'+width+'.png'})
  await page.getByRole('button',{name:'나가기',exact:true}).click()
  await until(()=>!read())
  assert.equal(await page.locator('.account-preview-runtime').count(),0)
  assert.deepEqual(errors,[])
  await context.close()
  // Keep observer lease alive and remove acknowledged synthetic wave events.
  broker.renew(watcher.header)
  for(const event of broker.pending(watcher.header))broker.ack(watcher.header,event)
 }
 if(authority)console.log('ACTUAL SERVER MOVEMENT',JSON.stringify(authority.stats()))
 if(!five)console.log('PASS gated actual private preview entry, signed aw1 denied unauth code, keyboard and mobile pointer, wave delivered to peer, release, no private token persistence')
}finally{clearInterval(watchTimer);await browser?.close();await new Promise(resolve=>server.close(resolve));await authority?.close()}
