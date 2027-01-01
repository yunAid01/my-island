// The built game in real browsers over the real SQL, all on this computer.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {localDatabase} from './local-db.mjs'
import {passwords} from './scenario.mjs'
export async function localIsland(){
 const {db}=await localDatabase(),requests=[]
 const api=Object.fromEntries(await Promise.all(['game','world','profile','garden','hunt','cards','personal-farm','islands'].map(async n=>['/api/'+n,(await import('../../api/'+n+'.js')).default])))
 api['/api/photos']=(await import('../../server/photos/handler.js')).default
 const server=createServer(async(req,res)=>{
  const admin=/^(\/api)?\/admin$/.test(req.url);if(admin)req.query={admin:'1'}
  const handler=admin?api['/api/world']:api[req.url]
  if(!handler){if(req.url!=='/'){res.statusCode=404;return res.end()}res.setHeader('Content-Type','text/html');return res.end(await readFile('dist/index.html'))}
  let body='';for await(const chunk of req)body+=chunk
  req.body=body;res.status=n=>{res.statusCode=n;return res}
  res.on('finish',()=>requests.push([req.url,req.method==='POST'&&req.url!=='/api/game'?body.slice(0,60):'',res.statusCode]))
  return handler(req,res)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const base='http://127.0.0.1:'+server.address().port,topics=new Map(),traffic={sent:0,billed:0},live=new Set(),errors=[],pages=[]
 function socket(ws){
  let joined
  live.add(ws)
  ws.onMessage(raw=>{
   const m=JSON.parse(raw)
   if(m.event==='phx_join'){joined=m.topic;if(!topics.has(joined))topics.set(joined,new Set());topics.get(joined).add(ws)}
   if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))
   else if(m.event==='broadcast'){
    const others=[...topics.get(m.topic)??[]].filter(c=>c!==ws);traffic.sent++;traffic.billed+=1+others.length
    for(const c of others)try{c.send(raw)}catch{}
   }
  })
  ws.onClose(()=>{topics.get(joined)?.delete(ws);live.delete(ws)})
 }
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}:{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=d3d11']})
 async function join(world,login,{size={width:640,height:420},context,fps=0,wait=90000,setup}={}){
  context??=await browser.newContext({viewport:size});const p=await context.newPage()
  pages.push(p)
  p.on('pageerror',e=>errors.push(login+': '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(login+' console: '+m.text().slice(0,300))})
  await p.addInitScript(()=>{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.graphics-quality.v1','low')})
  await setup?.(p)
  // Several pages share one graphics card here; fewer frames, same game.
  if(fps)await p.addInitScript(fps=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>raf(f),1000/fps)},fps)
  await p.route('**/*',r=>/^(blob|data):/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.fallback():r.abort())
  await p.routeWebSocket('**',socket)
  await p.goto(base+'/')
  await p.click(`.account-world-card:has-text("${world}")`)
  await p.fill('#accountLoginId',login);await p.fill('#accountLoginPassword',passwords[login])
  await p.click('#accountEntry button[type=submit]')
  await p.waitForSelector('#game:visible',{timeout:wait})
  return {p,context,login}
 }
 return {base,db,join,pages,errors,requests,topics,traffic,live,close:async()=>{await browser.close();server.close();await db.close()}}
}
