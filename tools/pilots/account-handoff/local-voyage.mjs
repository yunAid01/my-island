import {randomBytes} from 'node:crypto'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountQuotaGuard} from '../../../server/account-movement/quota-guard.mjs'
import {accountHuntPilot} from '../../../server/account-hunt/adapter.mjs'
import {accountWireSlot,joinAccountProfile} from '../../../server/account-profile-fields.js'
import {defeat} from '../../../src/world/monsters/monster-book.ts'
import {encounter} from './voyage-path.mjs'

// Fixed encounter on a disposable SQL database. Never serve on a hosted route.
export function localVoyage(f,env){
 if(process.env.VERCEL||process.env.VERCEL_ENV||process.env.NODE_ENV==='production'||env.VERCEL||
  env.ISLAND_LOCAL_VOYAGE!=='1'||env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT!=='1')throw Error('Local fixture only')
 const validateProfile=(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))
 const cfg={verify:f.verify,rpc:f.checkpointRpc,validateProfile,env:{...env,ISLAND_ACCOUNT_HUNT_PILOT:'1'}}
 const movement=accountCheckpointAuthority(cfg)
 const gate=accountQuotaGuard({mode:'synthetic',env,verify:f.verify,
  rpc:(name,args)=>f.serverHintRpc(name==='quota_reserve'?'server_quota_reserve':name,args)})
 const travel=gate.wrap('move',movement.handle)
 const secret=randomBytes(32).toString('hex')
 let calls=0
 return async(h,c)=>{
  if(++calls>220)return {status:429,data:null}
  if(c?.op==='board'&&c.to==='lava')return travel(h,c)
  if(c?.op==='land'&&Object.keys(c).length===1)return travel(h,{op:'read'})
  if(!(c?.op==='redeem'||c?.region==='lava'&&(c.op==='read'||c.op==='attack'&&c.slot===encounter.slot)))
   return {status:400,data:null}
  const rpc=async(name,args)=>{
   // The only admitted kill in this fixture. Record it on the same personal
   // CAS as the server-awarded loot, never from a client-submitted book.
   if(name==='commit'&&c.op==='redeem'){
    const actor=f.verify(h,Date.now()),s=args.p_world?.huntV1
    const foe=s?.encounters['lava/'+encounter.slot]
    if(!actor||actor.nonce!==args.p_nonce||foe?.hp!==0||!Object.hasOwn(foe.contributors,actor.accountId))
     throw Error('Unconfirmed defeat')
    defeat(args.p_assets.home,accountWireSlot(actor.role),'lava',encounter.slot)
   }
   return f.checkpointRpc(name,args)
  }
  return accountHuntPilot({...cfg,rpc,position:movement.position,secret})(h,c)
 }
}
