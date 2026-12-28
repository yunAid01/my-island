import {randomUUID} from 'node:crypto'
import {batchOK} from './peer-ground-runtime.mjs'
import {accountQuotaGuard} from './quota-guard.mjs'
import {accountPeerSnapshot} from '../account-peer-snapshot.mjs'
import {accountUuid,validAccountSeat,accountWorldCapacity} from '../account-preview-token.js'
import {accountRealtimeKey,realtimeStagingOrigin} from '../account-realtime-config.js'
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const positive=n=>Number.isSafeInteger(n)&&n>0
const fail=(status,reason)=>({status,data:{ok:false,reason}})
const reasons=new Set(['closed','expired','unknown','stale','headroom','budget'])
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.nonce===b.nonce&&a.worldId===b.worldId&&a.role===b.role&&a.generation===b.generation
const scoped=(a,mode)=>({p_nonce:a.nonce,p_world:a.worldId,p_seat:a.role,p_generation:a.generation,p_mode:mode})
const valid=(r,kind,mode,cap)=>exact(r,['allowed','mode','kind','reservedMessages','reservedAuth'])&&r.allowed===true&&r.mode===mode&&r.kind===kind&&r.reservedMessages===(kind==='move'?cap:0)&&r.reservedAuth===(kind==='grant'?cap:0)
const denied=r=>exact(r,['allowed','reason'])&&r.allowed===false&&reasons.has(r.reason)?fail(r.reason==='budget'?429:503,r.reason):fail(503,'unavailable')
const isHint=(h,serial,now)=>{
 if(!exact(h,['payload','signature'])||typeof h.payload!=='string'||!/^[A-Za-z0-9_-]{1,256}$/.test(h.payload)||typeof h.signature!=='string'||!/^[A-Za-z0-9_-]{86}$/.test(h.signature))return false
 try{const p=JSON.parse(Buffer.from(h.payload,'base64url').toString())
  return exact(p,['v','serial','issued','expires'])&&p.v===1&&p.serial===serial&&positive(p.issued)&&positive(p.expires)&&p.issued<=now&&p.expires>now&&p.expires<=p.issued+2000
 }catch{return false}
}
// No live route or allowlist. In the eventual protected handler this adapter
// uses only verified server dependencies; never accepts a browser topic,
// publication payload, signing key or provider origin.
export function accountServerHintRuntime({verify,rpc,proof,grant,config,env=process.env,clock=Date.now,mode='verified-preview',request=fetch}){
 if([verify,rpc,proof,grant,request,clock].some(f=>typeof f!=='function'))throw Error('Missing server hint runtime dependencies')
 const enabled=()=>process.env.VERCEL_ENV!=='production'&&env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_SERVER_HINT_PILOT==='1'&&env.ISLAND_ACCOUNT_QUOTA_PILOT==='1'&&
  config?.mode==='preview'&&config.origin===realtimeStagingOrigin&&/^sb_secret_[\w-]{24,200}$/.test(config.serviceKey??'')&&
  (mode==='synthetic'?env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT==='1'&&env.VERCEL!=='1'&&process.env.VERCEL!=='1'&&request!==fetch:
   mode==='verified-preview'&&env.ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED==='1'&&!!accountRealtimeKey(config,env))
 const guard=accountQuotaGuard({verify,rpc:(name,args)=>rpc(name==='quota_reserve'?'server_quota_reserve':name,args),env,mode,clock})
 const actor=h=>{const a=verify(h,clock());return a&&validAccountSeat(a.worldId,a.role)&&positive(a.generation)&&a.expires>clock()?a:null}
 const protect=handler=>async(h,c)=>enabled()?handler(h,c):fail(404,'closed')
 const clean=r=>{if(r.status!==200||!r.data)return r;const data={...r.data};delete data.checkpointHint;delete data.checkpointProof;return {status:200,data}}
 const ordinary=guard.wrap('move',async(h,c)=>clean(await proof(h,c)))
 const peers=protect(async(h,c)=>{
  if(!exact(c,['op'])||c.op!=='account-peers')return fail(400,'invalid')
  const a=actor(h);if(!a)return fail(401,'auth')
  try{
   // One SQL RPC for atomic quota reservation plus snapshot projection;
   // use the existing strict authority validator, not a new pose decoder.
   const r=await rpc('quota_peers',scoped(a,mode))
   if(!exact(r,['quota','snapshot']))return fail(503,'unavailable')
   if(!valid(r.quota,'read',mode,accountWorldCapacity[a.worldId]))return denied(r.quota)
   if(!r.snapshot||!same(a,actor(h)))return fail(503,'unavailable')
   return accountPeerSnapshot({verify,rpc:async(name,args)=>{
    if(name!=='peers'||args.p_nonce!==a.nonce)throw Error('Unexpected peer projection')
    return r.snapshot
   },env,clock})(h,c)
  }catch(e){return fail(e?.kind==='denied'?403:503,e?.kind==='denied'?'lease':'unavailable')}
 })
 async function announce(a,ticket,c,p){
  if(!isHint(p.checkpointHint,p.checkpointRevision,clock()))return
  try{
   const r=await rpc('hint_sender',{...scoped(a,mode),p_sequence:c.sequence,p_serial:p.checkpointRevision,p_ticket:ticket})
   const now=clock(),prefix='island-member-v2:preview:'+a.worldId+':'+a.role+':'+a.generation+':'
   if(!exact(r,['topic','expires'])||typeof r.topic!=='string'||!r.topic.startsWith(prefix)||!accountUuid(r.topic.slice(prefix.length))||
    !positive(r.expires)||r.expires<=now||r.expires>now+20000||!isHint(p.checkpointHint,p.checkpointRevision,now))return
   // Official single-message private Broadcast REST shape. Secret stays in server
   // apikey header; no client JWT/position forwarded. No retry after any
   // network ambiguity; the durable move is already accepted.
   await request(config.origin+'/realtime/v1/api/broadcast/'+encodeURIComponent(r.topic)+'/events/checkpoint-hint?private=true',{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(900),
    headers:{apikey:config.serviceKey,'Content-Type':'application/json'},body:JSON.stringify(p.checkpointHint)})
  }catch{} // delivery is best effort; never convert a committed move to failure
 }
 const move=protect(async(h,c)=>{
  if(c?.op!=='batch')return ordinary(h,c)
  if(!batchOK(c))return fail(400,'invalid')
  const a=actor(h);if(!a)return fail(401,'auth')
  try{
   const ticket=randomUUID(),r=await rpc('quota_hint_ticket',{...scoped(a,mode),p_sequence:c.sequence,p_ticket:ticket})
   if(!exact(r,['allowed','mode','kind','reservedMessages','reservedAuth','ticket']))return denied(r)
   const {ticket:t,...q}=r
   if(t!==ticket||!valid(q,'move',mode,accountWorldCapacity[a.worldId])||!same(a,actor(h)))return fail(503,'unavailable')
   const result=await proof(h,c)
   if(result.status===200&&result.data?.replayed===false&&same(a,actor(h)))await announce(a,ticket,c,result.data)
   return clean(result)
  }catch(e){return fail(e?.kind==='denied'?403:503,e?.kind==='denied'?'lease':'unavailable')}
 })
 return {move,peers,grant:protect(guard.wrap('grant',grant))}
}
