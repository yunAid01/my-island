import {validActor} from '../account-hunt/state.mjs'
import {accountWorldCapacity,validAccountSeat} from '../account-preview-token.js'
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const positive=n=>Number.isSafeInteger(n)&&n>0
const fail=status=>({status,data:null})
export function accountRosterPilot({verify,rpc,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing roster authority')
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_ROSTER_PILOT!=='1')return fail(404)
  if(!exact(c,['op'])||c.op!=='read')return fail(400)
  const t=clock(),a=verify(header,t)
  if(!validActor(a)||a.expires<=t)return fail(401)
  try{
   const r=await rpc('roster',{p_nonce:a.nonce}),i=r?.identity
   if(i?.accountId!==a.accountId||i.worldId!==a.worldId||i.role!==a.role||i.generation!==a.generation)return fail(403)
   const active=r.active,cap=accountWorldCapacity[a.worldId]
   if(r.capacity!==cap||!positive(r.until)||r.until<=clock()||r.until>t+21000||r.until>a.expires||
      !Array.isArray(active)||active.length<1||active.length>cap||
      !active.every(p=>exact(p,['role','generation'])&&validAccountSeat(a.worldId,p.role)&&positive(p.generation))||
      new Set(active.map(p=>p.role)).size!==active.length||!active.some(p=>p.role===a.role&&p.generation===a.generation))return fail(503)
   return {status:200,data:{worldId:a.worldId,capacity:cap,role:a.role,generation:a.generation,until:r.until,active}}
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
