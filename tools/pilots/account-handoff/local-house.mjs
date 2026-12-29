import {randomBytes} from 'node:crypto'
import {accountHouseEditor} from '../../../server/account-house/editor.mjs'
import {accountHousePilot} from '../../../server/account-house/adapter.mjs'
import {validAccountSeat} from '../../../server/account-preview-token.js'

// Volatile delivery of signed knocks and grants. No room data, user tokens or
// identity in the mailbox. Both generations are checked again by the SQL RPC.
export function localHouse(f,env){
 if(process.env.VERCEL_ENV||process.env.VERCEL||process.env.NODE_ENV==='production'||
    env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT!=='1')throw Error('Local only')
 const config={env:{...env,ISLAND_ACCOUNT_HOUSE_PILOT:'1'},verify:f.verify}
 const editor=accountHouseEditor({...config,rpc:f.rpc})
 const view=accountHousePilot({...config,rpc:f.houseRpc,key:randomBytes(32).toString('hex')})
 const mailbox=new Map()
 const ok=()=>({status:200,data:{ok:true}}),deny=status=>({status,data:null})
 let calls=0
 return async(h,c)=>{
  if(++calls>100)return deny(429)
  if(!c||typeof c!=='object'||Array.isArray(c))return deny(400)
  const a=f.verify(h)
  if(!a)return deny(401)
  if(c.op==='load'||c.op==='edit')return editor(h,c)
  const visiting=c.op==='visit'
  if(!['knock','accept','revoke','visit'].includes(c.op)||!validAccountSeat(a.worldId,c.peer)||a.role===c.peer||
   Object.keys(c).length!==(visiting?3:2)||visiting&&!Object.hasOwn(c,'after'))return deny(400)
  const {identity}=await f.rpc('read',{p_nonce:a.nonce})
  if(!identity||identity.worldId!==a.worldId||identity.role!==a.role||identity.accountId!==a.accountId)return deny(403)
  const owner=visiting||c.op==='knock'?c.peer:a.role
  const key=[a.worldId,owner,owner===a.role?c.peer:a.role].join('/')
  const item=mailbox.get(key)
  if(c.op==='knock'){
   const r=await view(h,{op:'challenge',owner})
   if(r.status!==200)return deny(r.status)
   mailbox.set(key,{challenge:r.data.challenge})
   return ok()
  }
  if(!item)return deny(403)
  if(c.op==='revoke'){mailbox.delete(key);return ok()}
  if(visiting){
   if(!item.grant)return deny(403)
   const r=await view(h,{op:'read',grant:item.grant,after:c.after})
   return mailbox.get(key)===item?r:deny(403)
  }
  if(!item.challenge)return deny(403)
  const r=await view(h,{op:'approve',challenge:item.challenge})
  if(r.status!==200||mailbox.get(key)!==item)return deny(403)
  mailbox.set(key,{grant:r.data.grant})
  return ok()
 }
}
