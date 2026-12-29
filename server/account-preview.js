import {createHmac,randomUUID} from 'node:crypto'
import {isIP} from 'node:net'
import {accountPreviewConfig,accountPreviewRpc,AccountRpcError,reportAccountPreview} from './account-preview-rpc.js'
import {accountUuid,accountWorldCapacity,issueAccountPreview,verifyAccountPreview,validAccountSeat} from './account-preview-token.js'
import {accountRealtimePreview} from './account-realtime-preview.js'
import {accountPasswordMatches,validAccountPassword} from './account-preview-password.js'
const publicWorlds=Object.freeze([
 {id:'dkrc',label:'DKRC 월드',theme:'five'},{id:'janghowon',label:'장호원 월드',theme:'garden'},
 {id:'healing',label:'힐링 월드',theme:'woods'},{id:'boksul',label:'복슬 월드',theme:'home'}
].map(Object.freeze))
const failure=(status,error,extra={})=>({status,data:{ok:false,error,...extra}})
const unavailable=()=>failure(503,'계정 입장이 아직 준비되지 않았어요.')
const loginFailure=(reason='login-unavailable')=>{reportAccountPreview(reason);return unavailable()}
const denied=()=>failure(401,'아이디·월드 또는 암호를 다시 확인해 주세요.')
const busy=()=>failure(409,'이미 접속 중이거나 세션이 종료되었어요.')
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const provisioned=r=>r?.provisioned===true&&r.accounts===9&&r.memberships===15&&r.worlds===4&&r.gameReady===false
// This factory is only invoked by configured /api/world preview handler or
// isolated tests. A successful credential check never serves a game bundle.
export function accountPreview(config,rpc=accountPreviewRpc(config),clock=Date.now){
 if(config?.mode!=='preview'||process.env.VERCEL_ENV==='production')throw new AccountRpcError()
 const ready=async()=>provisioned(await rpc('readiness',{}))
 const clientHash=ip=>createHmac('sha256',Buffer.from(config.signingKey,'hex')).update('account-preview-client-v1:'+ip).digest('hex')
 async function login(body,ip){
  if(!exact(body,['op','worldId','loginId','password'])||body.op!=='account-login'||!Object.hasOwn(accountWorldCapacity,body.worldId)||
   typeof body.loginId!=='string'||!(/^[a-z0-9_-]{1,24}$/).test(body.loginId)||!validAccountPassword(body.password))return denied()
  if(ip==null)return loginFailure('login-ip-missing')
  if(Array.isArray(ip)||typeof ip==='string'&&ip.includes(','))return loginFailure('login-ip-multiple')
  // isIP also accepts IPv6 scope identifiers. The proxy must send one bare address.
  if(typeof ip!=='string'||ip.includes('%')||isIP(ip)===0)return loginFailure('login-ip-invalid')
  let attempted=false
  try{
   if(!await ready())return loginFailure('login-readiness-closed')
   const attempt=await rpc('login_attempt',{p_login:body.loginId,p_client_hash:clientHash(ip)})
   attempted=true
   if(attempt?.allowed===false&&Number.isInteger(attempt.retryAfter)&&attempt.retryAfter>=1&&attempt.retryAfter<=300)
    return failure(429,'잠시 후 다시 시도해 주세요.',{retryAfter:attempt.retryAfter})
   if(attempt?.allowed!==true)return loginFailure('login-attempt-invalid')
   if(!await accountPasswordMatches(body.password,attempt.salt,attempt.hash)||!accountUuid(attempt.accountId))return denied()
   const nonce=randomUUID()
   let issued
   try{issued=await rpc('session',{p_account:attempt.accountId,p_world:body.worldId,p_nonce:nonce})}
   catch(e){return e instanceof AccountRpcError&&e.kind==='denied'?denied():loginFailure()}
   const role=issued?.seat,expires=Math.min(Date.parse(issued?.expires),clock()+15*60_000)
   if(issued?.world!==body.worldId||!validAccountSeat(body.worldId,role)||!Number.isSafeInteger(expires))return loginFailure()
   const lease=await rpc('lease',{p_nonce:nonce,p_operation:'claim'})
   if(lease?.ok===false)return busy()
   if(lease?.ok!==true||lease.world!==body.worldId||lease.seat!==role||!Number.isSafeInteger(lease.generation)||lease.generation<1){
    await rpc('lease',{p_nonce:nonce,p_operation:'release'}).catch(()=>{});return loginFailure()
   }
   const token=issueAccountPreview(config,{accountId:attempt.accountId,worldId:body.worldId,role,nonce,expires,generation:lease.generation},clock())
   if(!token){await rpc('lease',{p_nonce:nonce,p_operation:'release'}).catch(()=>{});return loginFailure()}
   return {status:200,data:{ok:true,token,worldId:body.worldId,role,expires,generation:lease.generation,gameReady:false}}
  }catch(e){
   // The POST transport has already classified readiness and attempt failures.
   return !attempted&&e instanceof AccountRpcError?unavailable():loginFailure()
  }
 }
 async function session(body,header){
  if(!exact(body,['op'])||!['account-renew','account-release'].includes(body.op))return failure(400,'잘못된 요청이에요.')
  const m=verifyAccountPreview(header,config,clock())
  if(!m)return denied()
  try{
   const op=body.op==='account-renew'?'renew':'release',lease=await rpc('lease',{p_nonce:m.nonce,p_operation:op})
   if(lease?.ok===false)return busy()
   if(lease?.ok!==true)return unavailable()
   if(op==='release')return {status:200,data:{ok:true}}
   const until=Math.min(Date.parse(lease.until),m.expires)
   if(lease.world!==m.worldId||lease.seat!==m.role||lease.generation!==m.generation||!Number.isSafeInteger(until)||until<=clock())return unavailable()
   return {status:200,data:{ok:true,worldId:m.worldId,role:m.role,expires:m.expires,generation:m.generation,until,gameReady:false}}
  }catch(e){return e instanceof AccountRpcError&&e.kind==='denied'?denied():unavailable()}
 }
 return {login,session,async status(){try{if(await ready())return {available:true,gameReady:false,worlds:publicWorlds};reportAccountPreview('fixture-closed');return null}catch{return null}}}
}
// Preserve legacy handler behavior for all other request bodies.
export function accountPreviewOperation(raw){
 let body
 try{body=typeof raw==='string'&&Buffer.byteLength(raw)<=1024?JSON.parse(raw):typeof raw==='object'&&raw!==null&&Buffer.byteLength(JSON.stringify(raw))<=1024?raw:null}catch{return null}
 return typeof body?.op==='string'&&['account-login','account-renew','account-release','account-realtime','account-renderer','account-peers','account-scene-move'].includes(body.op)?body:null
}
export async function accountPreviewStatus(){
 const config=accountPreviewConfig(process.env,true)
 return config?accountPreview(config).status():null
}
export async function accountPreviewRequest(req,body){
 const login=body.op==='account-login'
 const config=accountPreviewConfig(process.env,login)
 if(!config)return unavailable()
 if(body.op==='account-realtime')return accountRealtimePreview(config,accountPreviewRpc(config),body,req.headers?.authorization)
 if(!login)return accountPreview(config).session(body,req.headers?.authorization)
 reportAccountPreview('login-post')
 // Vercel's own forwarded IP only, never x-forwarded-for or a client field.
 // The preview environment must explicitly acknowledge this proxy boundary.
 const ip=req.headers&&Object.hasOwn(req.headers,'x-vercel-forwarded-for')?req.headers['x-vercel-forwarded-for']:undefined
 return accountPreview(config,accountPreviewRpc(config,fetch,'login')).login(body,ip)
}
