// Loopback-only authenticated entry; not api/game or a deployment feature.
import {createServer} from 'node:http'
import {accountWorldCapacity} from '../../../server/account-preview-token.js'
import {accountPreviewOperation} from '../../../server/account-preview.js'
import {accountRosterPilot} from '../../../server/account-roster/projection.mjs'
import {localCosmeticProfile} from './cosmetic-profile.mjs'
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
function same(a,m){return a?.accountId===m.accountId&&a.worldId===m.worldId&&a.role===m.role}
async function body(req,limit=4096){
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))throw Error('JSON required')
 let bytes=0;const chunks=[]
 for await(const chunk of req){bytes+=chunk.length;if(bytes>limit)throw Error('Oversize');chunks.push(chunk)}
 return JSON.parse(Buffer.concat(chunks))
}
export function localPrivateEntry({fixture,html,module,profilePilot=false,domainPilot=null,rosterPilot=false}){
 const {adapter,rpc,verify,load}=fixture,leases=new Map()
 const roster=rosterPilot?accountRosterPilot({verify,rpc:fixture.rosterRpc,env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_ROSTER_PILOT:'1'}}):null
 // Only exact DB-backed account, world and seat (including fifth seat).
 // Never route through legacy role selection, profile tokens, or main bundle.
 async function active(header){
  const m=verify(header)
  if(!m)return null
  const row=await rpc('read',{p_nonce:m.nonce})
  return same(row?.identity,m)?m:null
 }
 async function renew(m){
  const r=await rpc('lease',{p_nonce:m.nonce,p_operation:'renew'}),until=Math.min(Date.parse(r?.until),m.expires)
  if(!r?.ok||r.world!==m.worldId||r.seat!==m.role||r.generation!==m.generation||!Number.isSafeInteger(until)||until<=Date.now())return null
  const lease={worldId:m.worldId,role:m.role,generation:m.generation,capacity:accountWorldCapacity[m.worldId],until}
  leases.set(m.nonce,lease);return lease
 }
 async function release(m){
  leases.delete(m.nonce);return rpc('lease',{p_nonce:m.nonce,p_operation:'release'})
 }
 const server=createServer(async(req,res)=>{
  const send=(status,type,data)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(data)}
  const json=(status,data)=>send(status,'application/json',JSON.stringify(data))
  const deny=status=>json(status,{ok:false})
  try{
   if(req.socket.remoteAddress!=='127.0.0.1')return deny(403)
   if(req.method==='GET'&&req.url==='/')return send(200,'text/html; charset=utf-8',html)
   if(req.method==='GET'&&req.url==='/api/world')return json(200,{accounts:await adapter.status()})
   if(req.method!=='POST')return deny(405)
   const h=req.headers.authorization
   if(req.url==='/api/world'){
    const command=accountPreviewOperation(await body(req))
    if(!command)return deny(400)
    if(command.op==='account-login'){
     const result=await adapter.login(command,req.socket.remoteAddress)
     return json(result.status,result.data)
    }
    if(command.op==='account-realtime'&&domainPilot?.checkpointRealtime){const m=await active(h);if(!m||!leases.has(m.nonce))return deny(401);const result=await domainPilot.grant(h);return json(result.status,result.data)}
    if(command.op==='account-peers'&&domainPilot?.peerObservation){const m=await active(h);if(!m||!leases.has(m.nonce))return deny(401);const result=await domainPilot.peers(h,command);return json(result.status,result.data)}
    if(!['account-release','account-renew'].includes(command.op))return deny(400)
    const result=await adapter.session(command,h)
    if(command.op==='account-release'){const m=verify(h);if(m)leases.delete(m.nonce)}
    return json(result.status,result.data)
   }
   const m=await active(h)
   if(!m)return deny(401)
   if(req.url==='/private-entry.js'){
    // Check actual profile availability before sending a byte of protected
    // scene code; a missing legacy owner mapping cannot create a new wallet.
    const result=await load(m)
    if(result.status!==200){await release(m);return deny(result.status)}
    if(!await renew(m))return deny(409)
    return send(200,'text/javascript; charset=utf-8',module)
   }
   if(domainPilot?.houseObservation&&leases.has(m.nonce)&&['/api/house-view','/api/house-edit'].includes(req.url)){const handler=req.url==='/api/house-view'?domainPilot.view:domainPilot.edit;const result=await handler(h,await body(req));return json(result.status,result.data)}
   if(domainPilot&&leases.has(m.nonce)&&['/api/hunt','/api/movement','/api/resource','/api/farm'].includes(req.url)){
    const handler=req.url==='/api/hunt'?domainPilot.hunt:req.url==='/api/resource'?domainPilot.resource:req.url==='/api/farm'?domainPilot.farm:domainPilot.move
    if(!handler)return deny(404)
    const result=await handler(h,await body(req));return json(result.status,result.data)
   }
   if(profilePilot&&req.url==='/api/profile'&&leases.has(m.nonce)){
    const result=await localCosmeticProfile(fixture,m,req,await body(req,48*1024))
    return json(result.status,result.data??{ok:false})
   }
   if(req.url!=='/pilot'||!leases.has(m.nonce))return deny(404)
   const command=await body(req)
   if((domainPilot?.peerObservation||domainPilot?.houseObservation||domainPilot?.checkpointRealtime)&&['publish','events','ack','snapshot'].includes(command.op))return deny(404)
   if(domainPilot?.batchMode&&exact(command,['op','value'])&&command.op==='publish')return json(200,await domainPilot.publish(m,command.value))
   if(!exact(command,['op']))return deny(400)
   if(command.op==='roster'&&roster){const result=await roster(h,{op:'read'});return json(result.status,result.data)}
   if(command.op==='open'){
    const p=await load(m),lease=await renew(m)
    if(p.status!==200||!lease)return deny(409)
    // Fixture profile is read-only here. No private write endpoints.
    if(domainPilot?.hintRenderer)return json(200,{mode:'batched-account-preview',peerObservation:true,budgetVerified:true,lease,hintConnection:domainPilot.hintRenderer})
    if(domainPilot?.checkpointRealtime)return json(200,{mode:'checkpoint-realtime-proof',budgetVerified:true,lease,publicKey:domainPilot.publicKey})
    if(domainPilot?.houseObservation)return json(200,{mode:'read-only-account-preview',budgetVerified:true,houseObservation:true,lease})
    return json(200,{mode:domainPilot?.batchMode?'batched-account-preview':'read-only-account-preview',budgetVerified:true,lease,...(domainPilot?.peerObservation?{peerObservation:true,...(domainPilot.farmEventObservation?{farmEventObservation:true}:{})}:{}),profile:{worldId:m.worldId,...p.data},...(domainPilot?.farmMode?{farmAvailable:true}:domainPilot?.resourceMode?{resourceAvailable:true}:domainPilot?.batchMode&&domainPilot?.homeNavigation&&roster?{homeNavigation:true}:{})})
   }
   if(command.op==='renew')return json(200,await renew(m))
   if(command.op==='release'){await release(m);return json(200,true)}
   if(command.op==='snapshot')return json(200,{...leases.get(m.nonce),peers:[]})
   // Single-actor visual entry only, no broadcast or shared writes. The
   // five-browser wire harness separately tests actual peer propagation.
   if(command.op==='publish')return json(200,'accepted')
   if(command.op==='events')return json(200,[])
   if(command.op==='ack')return json(200,false)
   return deny(400)
  }catch(e){return deny(e?.kind==='denied'?401:503)}
 })
 return {server}
}
