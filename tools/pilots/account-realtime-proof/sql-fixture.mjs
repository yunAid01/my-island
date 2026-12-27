import {randomBytes,createHmac,timingSafeEqual} from 'node:crypto'
import {accountRealtimePreview} from '../../../server/account-realtime-preview.js'
import {AccountRpcError} from '../../../server/account-preview-rpc.js'
// Disposable SQL fixture only. Verifies the provider policy predicate with
// actual signed grant claims; does NOT emulate provider policy-cache behavior.
export async function localRealtimeFixture(db){
 const key=randomBytes(48).toString('base64url')
 await db.exec(`create or replace function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create or replace function realtime.topic() returns text language sql stable as $$select coalesce(current_setting('realtime.topic',true),'')$$;
 update island_account_draft.realtime_gate set enabled=true;`)
 function claims(token){
  if(typeof token!=='string'||token.length>2500)return null
  const [h,p,s,...extra]=token.split('.')
  if(extra.length||!h||!p||!s)return null
  try{
   const expected=createHmac('sha256',key).update(h+'.'+p).digest('base64url')
   if(expected.length!==s.length||!timingSafeEqual(Buffer.from(expected),Buffer.from(s)))return null
   const c=JSON.parse(Buffer.from(p,'base64url').toString())
   return c.exp*1000>Date.now()?c:null
  }catch{return null}
 }
 async function authorizeRealtime(token,topic,write){
  const c=claims(token);if(!c)return false
  try{return await db.transaction(async tx=>{
   await tx.exec('set local role authenticated')
   await tx.query("select set_config('request.jwt.claims',$1,true),set_config('realtime.topic',$2,true)",[JSON.stringify(c),topic])
   return (await tx.query('select public.island_account_rt_allowed_draft($1) as allowed',[write])).rows[0].allowed===true
  })}catch{return false}
 }
 return {bind(config,rpc){
  const env={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:key}
  const rtRpc=async(name,args)=>{
   if(name!=='rt_grant')return rpc(name,args)
   try{return (await db.query('select public.island_account_rt_grant_draft($1,$2) as grant',[args.p_nonce,args.p_generation])).rows[0].grant}
   catch(e){throw new AccountRpcError(e.code==='42501'?'denied':'unavailable')}
  }
  return {realtimeGrant:header=>accountRealtimePreview(config,rtRpc,{op:'account-realtime'},header,{env}),authorizeRealtime}
 }}
}
