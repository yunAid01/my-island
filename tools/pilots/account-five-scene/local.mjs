import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {accountRendererHandler} from '../../../server/account-renderer-preview.js'
import {accountProfileTransaction} from '../../../server/account-profile-store.js'
import {accountWireSlot,joinAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'

if(process.env.VERCEL_ENV)throw Error('Disposable database only')
const seats={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
export async function prepareWorlds(f){
 let k=0
 for(const [worldId,indices] of Object.entries(seats)){
  for(const [role,i] of indices.entries()){
   const {login:loginId,password}=f.credentials[i]
   const r=await f.adapter.login({op:'account-login',worldId,loginId,password},'192.0.2.1')
   assert.equal(r.status,200)
   const h='Bearer '+r.data.token,m=f.verify(h)
   try{
    assert.ok(m&&m.role===role&&m.worldId===worldId)
    const profile=body=>accountProfileTransaction(m,body,f.rpc)
    assert.equal((await profile({op:'load-existing'})).status,409)
    const {state,revision}=(await f.load(m)).data
    assert.equal(state.wardrobe.wearing,i===0&&k?1:0)
    assert.equal(state.home.plots.some(p=>p.dug),false)
    assert.equal(state.looks[0],0)
    if(i===0&&!k){
     state.wardrobe.wearing=1;state.looks[0]=2
     assert.equal((await profile({op:'save',revision,state})).status,200)
    }
    // In-memory fixture preparation only. Give each world's home its own
    // plot index. Generic browser saves cannot edit farmland or balances.
    const row=await f.rpc('read',{p_nonce:m.nonce})
    state.home.plots[k].dug=true
    assert.equal((await profile({op:'save',revision:row.assets.revision,state})).status,403)
    const {estate}=splitAccountProfile(state,accountWireSlot(role))
    const saved=await f.rpc('commit',{p_nonce:m.nonce,p_operation:randomUUID(),p_asset_rev:null,p_assets:null,
     p_estate_rev:row.estate.revision,p_estate:estate,p_world_rev:null,p_world:null})
    assert.equal(saved.estateRevision,row.estate.revision+1)
    assert.deepEqual((await profile({op:'load-existing'})).data.state,state)
   }finally{await f.adapter.session({op:'account-release'},h)}
  }
  k++
 }
 console.log('PASS four worlds 5/4/4/2, shared owned outfit, scoped home and plots, generic farm saves denied')
}

export async function serve(f){
 const html=await readFile(new URL('./index.html',import.meta.url))
 const code=Buffer.from((await build({entryPoints:['tools/pilots/account-five-scene/page.ts'],bundle:true,minify:true,
  write:false,format:'esm',platform:'browser',charset:'utf8'})).outputFiles[0].contents)
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
 const {handle:move}=accountCheckpointAuthority({env,verify:f.verify,rpc:f.checkpointRpc,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))})
 const peers=accountPeerSnapshot({env,verify:f.verify,rpc:f.peerRpc})
 const renderer=accountRendererHandler({env:()=>env,config:()=>({mode:'preview'}),verify:(h,_,now)=>f.verify(h,now),rpc:()=>f.rpc,read:async()=>code})
 const limits={requests:1200,reads:800,batches:15},sessions=new Set()
 let url
 const server=createServer(async(req,res)=>{
  res.status=status=>{res.statusCode=status;return res}
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Type','application/json')
  const deny=code=>res.status(code).end('{}')
  try{
   if(req.socket.remoteAddress!=='127.0.0.1'||'http://'+req.headers.host!==url||req.headers.origin&&req.headers.origin!==url)return deny(403)
   if(req.method==='GET'&&req.url==='/'){
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; connect-src 'self' data: blob:; img-src blob: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)
   }
   if(req.method==='GET'&&req.url==='/api/world')return res.end(JSON.stringify(await f.adapter.status()))
   if(req.method!=='POST'||!['/api/movement','/api/world','/api/profile'].includes(req.url))return deny(404)
   if(req.headers['content-type']!=='application/json')return deny(415)
   let size=0;const parts=[]
   for await(const chunk of req){if((size+=chunk.length)>2048)return deny(413);parts.push(chunk)}
   const c=req.body=JSON.parse(Buffer.concat(parts)),h=req.headers.authorization
   if(!c||typeof c.op!=='string')return deny(400)
   const send=({status,data})=>res.status(status).end(JSON.stringify(data??{}))
   if(req.url==='/api/world'&&c.op==='account-release'){
    const result=await f.adapter.session(c,h)
    if(result.status===200)sessions.delete(h)
    return send(result)
   }
   if(--limits.requests<0)return deny(429)
   if(req.url==='/api/profile')return c.op==='load-existing'?await f.profileHandler(req,res):deny(400)
   if(req.url==='/api/movement'){
    if(!['start','read','batch'].includes(c.op))return deny(400)
    if(c.op==='batch'&&--limits.batches<0)return deny(429)
    return send(await move(h,c))
   }
   if(c.op==='account-login'){
    const result=await f.adapter.login(c,req.socket.remoteAddress)
    if(result.status===200)sessions.add('Bearer '+result.data.token)
    return send(result)
   }
   if(c.op==='account-renew')return send(await f.adapter.session(c,h))
   if(c.op==='account-renderer')return await renderer(req,res,c)
   if(c.op==='account-peers')return --limits.reads<0?deny(429):send(await peers(h,c))
   return deny(404)
  }catch{return deny(503)}
 })
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
 url='http://127.0.0.1:'+server.address().port
 console.log('Local private observation module bytes',code.length)
 return {url,move,async close(){
  await new Promise(ok=>server.close(ok))
  for(const h of sessions)await f.adapter.session({op:'account-release'},h)
  console.log('Local peer reads',800-limits.reads,'batches',15-limits.batches)
 }}
}
