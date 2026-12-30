// Local HTTP + WebSocket harness. No production config, network publisher or provider flag.
import {createServer} from 'node:http'
import {randomBytes,generateKeyPairSync} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {sceneBridge} from '../../../server/account-scene/preview.mjs'
import {accountRendererHandler} from '../../../server/account-renderer-preview.js'
import {accountPreviewOperation} from '../../../server/account-preview.js'
import {buildAccountRenderer} from '../../account-renderer-bundle.mjs'
import {localRealtimeSocket} from '../account-realtime-proof/socket.mjs'
import {localField} from './local-field.mjs'
import {gameModules} from './game-modules.mjs'
import {localHouse} from './local-house.mjs'
import {appearanceRegistry,projectResponse} from './appearance.mjs'
import {localVoyage} from './local-voyage.mjs'

export async function serve(f,{play=false,main=false,house=false,voyage=false,privateLife=null}={}){
 if(process.env.VERCEL_ENV||process.env.VERCEL)throw Error('Offline only')
 let html=await readFile('web/index.html','utf8')
 for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
  const asset=await readFile('web/'+file,'utf8')
  html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+asset+'</style>':asset)
 }
 const loader=await readFile('web/island-loader.js','utf8')+await readFile('web/four-worlds-entry.js','utf8')
 const theme=await readFile('web/paper.css','utf8')
 const face=await readFile('web/Jua-Regular.woff2'),license=await readFile('web/Jua-OFL.txt','utf8')
 html=html.replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+theme+'</style>')
  .replace('Jua-Regular.woff2',()=> 'data:font/woff2;base64,'+face.toString('base64'))
  .replace('/*Jua-OFL.txt*/',()=> '/*'+license+'*/')
 html=html.replace('/*island-loader.js*/',()=>loader)
 const game=main&&play?await gameModules(house,voyage):null
 const module=game?.controller??await buildAccountRenderer()
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',
  ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_QUOTA_PILOT:'1',
  ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1',ISLAND_ACCOUNT_SERVER_HINT_PILOT:'1'}
 const config={mode:'preview',origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',serviceKey:'sb_secret_'+randomBytes(32).toString('hex')}
 const render=code=>accountRendererHandler({env:()=>env,config:()=>config,verify:(h,_,t)=>f.verify(h,t),rpc:()=>f.rpc,read:async()=>code})
 const renderer=render(module)
 const stats={profiles:0,modules:0,rest:0,legacy:0,releases:0},active=new Set()
 let url,socket
 const rpc=(name,args)=>['read','movement_read','movement_write'].includes(name)?f.checkpointRpc(name,args):f.serverHintRpc(name,args)
 if(game&&voyage)env.ISLAND_LOCAL_VOYAGE='1'
 const expedition=game&&voyage?localVoyage(f,env):null
 const field=play?localField(f,env):null
 const visit=game&&house?localHouse(f,env):null
 const looks=game?appearanceRegistry():null
 const route=sceneBridge({env,verify:f.verify,config,rpc,renderer,mode:'synthetic',grant:f.realtimeGrant,localField:!!field,
  access:async a=>(await f.rpc('read',{p_nonce:a.nonce})).identity?.accountId===a.accountId,
  privateKey:generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey,
  publishableKey:'sb_publishable_localfixture01234567890123456789',
  request:async(path,init)=>{
   const u=new URL(path)
   if(u.origin!==config.origin||u.search!=='?private=true'||init.method!=='POST'||init.headers.apikey!==config.serviceKey)throw Error('Denied')
   stats.rest++
   await socket.serverBroadcast(decodeURIComponent(u.pathname.split('/')[5]),{type:'broadcast',event:'checkpoint-hint',payload:JSON.parse(init.body)})
   return new Response('',{status:202})
  }})
 const server=createServer(async(req,res)=>{
  res.status=code=>{res.statusCode=code;return res}
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Content-Type','application/json')
  const deny=code=>res.status(code).end('{}')
  try{
   if(req.socket.remoteAddress!=='127.0.0.1'||'http://'+req.headers.host!==url||req.headers.origin&&req.headers.origin!==url)return deny(403)
   if(req.url==='/'&&req.method==='GET'){
    res.setHeader('Content-Security-Policy',"connect-src 'self' ws://"+req.headers.host+" blob: data:; frame-ancestors 'none'; form-action 'none'")
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end(html)
   }
   if(req.url==='/api/game')stats.legacy++
   if(req.url==='/api/world'&&req.method==='GET'){
    const accounts=await f.adapter.status()
    return res.end(JSON.stringify({pilot:false,accounts:{...accounts,...(stats.previewOff?{}:{scene:'server-hints-v1'})}}))
   }
   if(privateLife&&req.url==='/api/private-photos')return await privateLife.photos(req,res)
   if(req.method!=='POST'||!['/api/world','/api/profile'].includes(req.url)||req.headers['content-type']!=='application/json')return deny(404)
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>2048)return deny(413)}
   const h=req.headers.authorization,body=req.body=JSON.parse(raw)
   if(req.url==='/api/profile'){
    if(privateLife&&!stats.refuse&&['life','life-read'].includes(body.op))return await privateLife.profile(req,res)
    if(body.op!=='load-existing'||stats.refuse)return deny(403)
    stats.profiles++
    const reply=looks?projectResponse(res,row=>{looks.add(f.verify(h),row);return privateLife?{...row,privateLifePilot:true}:row}):res
    return await f.profileHandler(req,reply)
   }
   if(expedition&&body?.op==='account-expedition'&&Object.keys(body).length===2&&Object.hasOwn(body,'command')){
    if(!active.has(h))return deny(401)
    const result=await expedition(h,body.command)
    return res.status(result.status).end(JSON.stringify(result.data))
   }
   if(visit&&body?.op==='account-house'&&Object.keys(body).length===2&&Object.hasOwn(body,'command')){
    if(!active.has(h))return deny(401)
    const result=await visit(h,body.command)
    return res.status(result.status).end(JSON.stringify(result.data))
   }
   if(field&&body?.op==='account-field'&&Object.keys(body).length===2&&Object.hasOwn(body,'command')){
    if(!active.has(h))return deny(401)
    const result=await field(h,body.command)
    return res.status(result.status).end(JSON.stringify(result.data))
   }
   if(game&&Object.keys(body).length===1&&['account-main-core','account-main-rooms'].includes(body.op)){
    if(!active.has(h))return deny(401)
    const code=body.op==='account-main-core'?game.core:game.rooms
    return await render(code)(req,res,{op:'account-renderer'})
   }
   const c=accountPreviewOperation(body)
   if(!c)return deny(400)
   if(['account-login','account-renew','account-release'].includes(c.op)){
    const result=c.op==='account-login'?await f.adapter.login(c,req.socket.remoteAddress):await f.adapter.session(c,h)
    if(result.data?.token)active.add('Bearer '+result.data.token)
    if(c.op==='account-release'&&result.status===200){looks?.leave(f.verify(h));active.delete(h);stats.releases++}
    return res.status(result.status).end(JSON.stringify(result.data))
   }
   if(c.op==='account-renderer')stats.modules++
   const reply=looks&&c.op==='account-peers'?projectResponse(res,s=>({...s,looks:looks.project(s)})):res
   return await route(req,reply,c)
  }catch{return deny(503)}
 })
 socket=localRealtimeSocket(server,f.authorizeRealtime)
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
 url='http://127.0.0.1:'+server.address().port
 return {url,stats,socket,async close(){
  await socket.close()
  await new Promise(ok=>{server.close(ok);server.closeAllConnections()})
  for(const h of active)await f.adapter.session({op:'account-release'},h)
 }}
}
