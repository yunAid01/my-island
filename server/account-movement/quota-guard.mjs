import {validAccountSeat} from '../account-preview-token.js'
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const reasons=new Set(['closed','expired','unknown','stale','headroom','budget'])
const fail=(status,reason)=>({status,data:{ok:false,reason}})
// Separate preview-only wrapper. No hosted RPC allowlist/route yet. Every
// forwarding attempt reserves a durable SQL allocation first; no refund,
// no process-local counter, no client-provided cost or quota status.
export function accountQuotaGuard({verify,rpc,env=process.env,clock=Date.now,mode='verified-preview'}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing quota guard dependencies')
 const enabled=()=>env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_QUOTA_PILOT==='1'&&process.env.VERCEL_ENV!=='production'&&
  (mode==='synthetic'?env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT==='1'&&env.VERCEL!=='1'&&process.env.VERCEL!=='1':
   mode==='verified-preview'&&env.ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED==='1'&&env.VERCEL==='1')
 function wrap(kind,handler){
  if(!['grant','read','move'].includes(kind)||typeof handler!=='function')throw Error('Invalid quota action')
  return async(header,command)=>{
   if(!enabled())return fail(404,'closed')
   const a=verify(header,clock())
   if(!a||!validAccountSeat(a.worldId,a.role)||!Number.isSafeInteger(a.generation)||a.generation<1)return fail(401,'auth')
   try{
    const r=await rpc('quota_reserve',{p_nonce:a.nonce,p_world:a.worldId,p_seat:a.role,p_generation:a.generation,p_kind:kind,p_mode:mode})
    if(exact(r,['allowed','reason'])&&r.allowed===false&&reasons.has(r.reason))return fail(r.reason==='budget'?429:503,r.reason)
    const cap={dkrc:5,janghowon:4,healing:4,boksul:2}[a.worldId]
    if(!exact(r,['allowed','mode','kind','reservedMessages','reservedAuth'])||r.allowed!==true||r.mode!==mode||r.kind!==kind||r.reservedMessages!==(kind==='move'?cap:0)||r.reservedAuth!==(kind==='grant'?cap:0))return fail(503,'unavailable')
    // No handler call after expiry/identity change. The handler independently
    // verifies current lease and CAS; the reservation is intentionally spent.
    const b=verify(header,clock())
    if(!b||b.accountId!==a.accountId||b.nonce!==a.nonce||b.worldId!==a.worldId||b.role!==a.role||b.generation!==a.generation)return fail(401,'auth')
    return await handler(header,command)
   }catch(e){return fail(e?.kind==='denied'?403:503,e?.kind==='denied'?'lease':'unavailable')}
  }
 }
 return {wrap}
}
