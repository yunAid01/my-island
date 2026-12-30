import {randomUUID} from 'node:crypto'
import {buySeeds} from '../../src/world/farming/meadow.ts'
import {perform} from '../../src/world/land/settlement.ts'
import {joinAccountProfile,splitAccountProfile,accountWireSlot} from '../account-profile-fields.js'
import {validActor,safe} from '../account-hunt/state.mjs'
import {exact} from './state.mjs'

const valid=(c,sword)=>c?.op==='supply'&&safe(c.revision)&&c.revision>0&&c.revision<Number.MAX_SAFE_INTEGER&&
 (c.item==='seed'?exact(c,['op','item','revision','crop'])&&safe(c.crop)&&c.crop<4:
  (['can','shovel'].includes(c.item)||sword&&c.item==='sword')&&exact(c,['op','item','revision']))
const fail=status=>({status,data:null})
// An authenticated purchase consumes the *personal* revision even when the
// account has multiple world memberships. No client-selected prices or saves.
export function accountFieldSupplies({verify,rpc,env=process.env,clock=Date.now}){
 return async(header,command)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_FARM_PILOT!=='1')return fail(404)
  const sword=command?.item==='sword'&&env.ISLAND_LOCAL_VOYAGE==='1'&&env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT==='1'&&
   !env.VERCEL&&!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.NODE_ENV!=='production'
  if(!valid(command,sword))return fail(400)
  try{
   const now=clock(),a=verify(header,now)
   if(!validActor(a)||a.expires<=now)return fail(401)
   const row=await rpc('read',{p_nonce:a.nonce})
   if(row?.identity?.accountId!==a.accountId||row.identity.worldId!==a.worldId||row.identity.role!==a.role)return fail(403)
   if(!row.assets?.state||!row.estate?.state||row.assets.revision!==command.revision)return fail(409)
   const slot=accountWireSlot(a.role),p=joinAccountProfile(row.assets.state,row.estate.state,slot)
   if(!p||a.role!==0&&Object.hasOwn(p,'boksul'))return fail(409)
   if(command.item==='seed'){
    if(!buySeeds(p.home,command.crop))return fail(409)
   }else{
    if(command.item==='can'&&!p.home.can&&!perform(p.home,{type:'can',i:0},now))return fail(409)
    if(p.tool===command.item&&row.assets.state.home.can===p.home.can)return fail(409)
    p.tool=command.item
   }
   const split=splitAccountProfile(p,slot)
   if(!split||!joinAccountProfile(split.assets,row.estate.state,slot))return fail(409)
   const t=clock(),live=verify(header,t)
   if(t>=a.expires||!['accountId','worldId','role','generation','nonce'].every(k=>live?.[k]===a[k]))return fail(401)
   const result=await rpc('commit',{p_nonce:a.nonce,p_operation:randomUUID(),p_asset_rev:command.revision,p_assets:split.assets,
    p_world_rev:null,p_world:null,p_estate_rev:null,p_estate:null})
   if(result?.conflict)return fail(409)
   if(result?.assetsRevision!==command.revision+1)return fail(503)
   return {status:200,data:{assetRevision:result.assetsRevision,worldId:a.worldId}}
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
