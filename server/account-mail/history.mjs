import {validActor} from '../account-hunt/state.mjs'
import {validAccountSeat} from '../account-preview-token.js'
import {validPost} from '../../src/world/mail/post.js'
import {validMailStyle} from '../../src/world/mail/mail-style.js'
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const fail=status=>({status,data:null})
export function accountMailHistory({verify,rpc,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing mail history authority')
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_MAIL_HISTORY_PILOT!=='1')return fail(404)
  if(!exact(c,['op','offset'])||c.op!=='read'||!Number.isSafeInteger(c.offset)||c.offset<0||c.offset>10000)return fail(400)
  const a=verify(header,clock())
  if(!validActor(a)||a.expires<=clock())return fail(401)
  try{
   const r=await rpc('mail_history',{p_nonce:a.nonce,p_offset:c.offset})
   if(r?.identity?.accountId!==a.accountId||r.identity.worldId!==a.worldId||r.identity.role!==a.role||r.identity.generation!==a.generation)return fail(403)
   const letters=r.letters
   if(!Array.isArray(letters)||letters.length>50||!letters.every(l=>exact(l,['kind','id','from','to','text','time','style'])&&
    ['couple','village'].includes(l.kind)&&typeof l.id==='string'&&l.id.length>0&&l.id.length<=120&&
    validAccountSeat(a.worldId,l.from)&&validAccountSeat(a.worldId,l.to)&&l.from!==l.to&&(l.from===a.role||l.to===a.role)&&
    l.id.startsWith(l.from+'-')&&validPost({letters:[{id:'0'+l.id.slice(1),text:l.text,time:l.time}]},0)&&
    (l.style===null||validMailStyle(l.style))))return fail(503)
   return {status:200,data:{worldId:a.worldId,letters:structuredClone(letters)}}
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
