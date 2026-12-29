import {randomUUID} from 'node:crypto'
import {commitSpatial} from '../account-movement/spatial-commit.mjs'
import {joinAccountProfile,splitAccountProfile,accountWireSlot} from '../account-profile-fields.js'
import {capacities,safe,validActor} from '../account-hunt/state.mjs'
import {commandOK,initial,validState,sameCommand,phases,propose} from './state.mjs'
const obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const record=r=>obj(r)&&safe(r.revision)&&obj(r.state)
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation
const fail=(status,error)=>({status,data:{error}})
// No hosted endpoint; opt-in local account shared fixed field. Not a
// migration from legacy owner/guest fields; deployment must drain separately.
export function accountFarmPilot({verify,rpc,position,clock=Date.now,env=process.env}){
 if([verify,rpc,position,clock].some(v=>typeof v!=='function'))throw Error('Missing account farm dependencies')
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_FARM_PILOT!=='1')return fail(404,'disabled')
  if(!commandOK(c))return fail(400,'invalid')
  const a=verify(header,clock())
  if(!validActor(a))return fail(401,'auth')
  for(let i=0;i<8;i++){
   try{
    const now=clock()
    if(!safe(now)||!same(a,verify(header,now))||a.expires<=now)return fail(401,'auth')
    const row=await rpc('read',{p_nonce:a.nonce})
    if(row?.identity?.accountId!==a.accountId||row.identity.worldId!==a.worldId||row.identity.role!==a.role)return fail(403,'lease')
    if(!record(row.world)||!record(row.assets)||!record(row.estate))return fail(409,'profile')
    const slot=accountWireSlot(a.role),profile=joinAccountProfile(row.assets.state,row.estate.state,slot)
    if(!profile)return fail(409,'profile')
    const world=structuredClone(row.world.state)
    let s=world.fixedFarmV1??initial(capacities[a.worldId])
    if(!validState(s,capacities[a.worldId]))return fail(503,'ledger')
    const v=()=>({worldId:a.worldId,worldRevision:row.world.revision,assetRevision:row.assets.revision,
      revision:s.revision,plots:s.plots,phases:phases(s,now),now,seeds:profile.home.seeds??[0,0,0],stock:profile.home.stock,miles:profile.home.miles,
      ...(env.ISLAND_ACCOUNT_FARM_SUPPLIES==='1'?{hasCan:profile.home.can,equipped:['shovel','can'].includes(profile.tool)?profile.tool:''}:{})})
    if(c.op==='read')return {status:200,data:v()}
    const last=s.last[a.role]
    if(last?.accountId===a.accountId&&sameCommand(last.command,c))return {status:200,data:{...v(),replayed:true}}
    const p=await position(a,now),next=propose(s,a,c,profile,p,now)
    if(!next)return fail(409,'unavailable')
    profile.home=next.home
    const split=splitAccountProfile(profile,slot)
    if(!split||!joinAccountProfile(split.assets,row.estate.state,slot))return fail(409,'profile')
    s=next.state;world.fixedFarmV1=s
    const changed=await commitSpatial(rpc,p,env,{p_nonce:a.nonce,p_operation:randomUUID(),p_asset_rev:row.assets.revision,p_assets:split.assets,p_estate_rev:null,p_estate:null,p_world_rev:row.world.revision,p_world:world})
    if(changed?.conflict===true)continue
    if(changed?.assetsRevision!==row.assets.revision+1||changed.worldRevision!==row.world.revision+1||!safe(changed.estateRevision))return fail(503,'commit')
    return {status:200,data:{...v(),worldRevision:changed.worldRevision,assetRevision:changed.assetsRevision,replayed:false}}
   }catch(e){return e?.kind==='denied'?fail(403,'lease'):fail(503,'storage')}
  }
  return fail(409,'conflict')
 }
}
