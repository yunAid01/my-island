import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {accountFieldSupplies} from '../../../server/account-farm/supplies.mjs'
import {accountWireSlot,joinAccountProfile} from '../../../server/account-profile-fields.js'

// Never mounted in the deployed world API. Only the disposable database has
// the movement_action RPC for atomic checkpoint + world + personal commits.
export function localField(f,env){
 if(process.env.VERCEL_ENV||process.env.VERCEL||process.env.NODE_ENV==='production'||env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT!=='1')
  throw Error('Local fixture only')
 const cfg={verify:f.verify,rpc:f.checkpointRpc,env:{...env,ISLAND_ACCOUNT_FARM_PILOT:'1',ISLAND_ACCOUNT_FARM_SUPPLIES:'1'}}
 const authority=accountCheckpointAuthority({...cfg,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))})
 const farm=accountFarmPilot({...cfg,position:authority.position})
 const supply=accountFieldSupplies(cfg)
 let calls=0
 return async(h,command)=>{
  if(++calls>100)return {status:429,data:null}
  return command?.op==='supply'?supply(h,command):farm(h,command)
 }
}
