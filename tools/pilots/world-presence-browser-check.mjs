import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {syntheticRegistry,createAdmission} from './account-admission/admission.mjs'
import {memoryRateLimit} from './account-admission/rate-limit.mjs'
import {syntheticPresence} from './account-admission/presence.mjs'
import {localWorldTransport} from './world-presence-transport.mjs'
const {outputFiles}=await build({entryPoints:[process.env.ACCOUNT_SCENE?'tools/pilots/account-world-browser-page.ts':'tools/pilots/world-presence-browser-page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {records,passwords}=await syntheticRegistry()
const admission=await createAdmission({records,limiter:memoryRateLimit({accountMax:30,clientMax:60})})
const broker=localWorldTransport(syntheticPresence(admission),{
 limit:{rate:35,capacity:40,monthly:10000},identity:h=>admission.verify(h)?.accountId
})
const server=createServer(async(req,res)=>{
 const send=(type,status,content)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(content)}
 if(req.method==='GET'&&req.url==='/')return send('text/html',200,'<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff8e5;color:#29483c;font:700 clamp(13px,2vw,18px) system-ui}output{display:block;height:50px;padding:12px;box-sizing:border-box}</style><output>Local preview</output><script type=module src=/test.js></script>')
 if(req.method==='GET'&&req.url==='/test.js')return send('text/javascript',200,outputFiles[0].contents)
 if(req.method!=='POST'||req.url!=='/pilot'||!admission.verify(req.headers.authorization))return send('text/plain',403,'Denied')
 try{
  const parts=[];let bytes=0
  for await(const data of req){bytes+=data.length;if(bytes>4096)throw Error('Too large');parts.push(data)}
  const {op,value}=JSON.parse(Buffer.concat(parts).toString()),header=req.headers.authorization
  const result=({claim:()=>broker.claim(header),snapshot:()=>broker.snapshot(header),publish:()=>broker.publish(header,value.packet,value.essential),events:()=>broker.pending(header),ack:()=>broker.ack(header,value),renew:()=>broker.renew(header),release:()=>broker.release(header)})[op]?.()
  if(result===undefined)return send('text/plain',403,'Denied')
  send('application/json',200,JSON.stringify(result))
 }catch{send('text/plain',400,'Invalid')}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const out='.local-only/'+(process.env.ACCOUNT_SCENE?'five-seat-island':'five-seat-browser')
await mkdir(out,{recursive:true})
let browser
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const login=async(accountId,worldId)=>{
  const reply=await admission.login({accountId,worldId,password:passwords.get(accountId)},randomBytes(12).toString('hex'))
  assert.equal(reply.status,200);return 'Bearer '+reply.token
 }
 async function join(id,world,width=1280){
  const token=await login(id,world),context=await browser.newContext({viewport:{width,height:width===390?844:720}})
  await context.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort())
  const page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.waitForFunction(()=>window.pilot)
  const lease=await page.evaluate(token=>window.pilot.start(token),token)
  return {token,context,page,lease,errors}
 }
 const peers=[]
 for(const id of ['jiwon','yejin','taeyoung','beomjin','seoyeon'])peers.push(await join(id,'dkrc',id==='seoyeon'?390:1280))
 const outside=await join('hyoseon','janghowon')
 const tick=a=>a.page.evaluate(token=>window.pilot.tick(token),a.token)
 for(let i=0;i<3;i++){await wait(600);for(const a of [...peers,outside])await tick(a)}
 for(const a of peers){const visible=await tick(a);assert.deepEqual(visible.map(x=>x.role),[0,1,2,3,4]);assert.ok(visible.every(x=>x.vertices>0))}
 assert.deepEqual((await tick(outside)).map(v=>v.role),[2])
 await peers[0].page.screenshot({path:out+'/five-pc.png'})
 await peers[4].page.screenshot({path:out+'/five-mobile.png'})
 const fifth=peers[4]
 assert.ok(await fifth.page.evaluate(()=>window.pilot.move(7.5)))
 await fifth.page.evaluate(()=>window.pilot.action('dig'))
 await wait(600);await tick(fifth)
 for(const a of peers.slice(0,4)){
  const visible=await tick(a),v=visible.find(x=>x.role===4)
  assert.ok(Math.abs(v.x-7.5)<.4);assert.equal(v.action,'dig');assert.equal(v.shovel,true)
 }
 await peers[0].page.screenshot({path:out+'/fifth-dig.png'})
 await fifth.page.evaluate(()=>window.pilot.stop())
 for(const a of peers.slice(0,4))assert.deepEqual((await tick(a)).map(v=>v.role),[0,1,2,3])
 await fifth.context.close()
 const replacement=await join('seoyeon','dkrc',390)
 assert.ok(replacement.lease.generation>fifth.lease.generation)
 await wait(600);await tick(replacement)
 assert.deepEqual((await tick(peers[0])).map(v=>v.role),[0,1,2,3,4])
 for(const a of [...peers,outside,replacement])assert.deepEqual(a.errors,[])
 console.log('PASS six isolated browser contexts, real player rigs, literal role4 moves/digs, separate world, release and reconnect; no external requests')
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
