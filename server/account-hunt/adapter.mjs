import {randomUUID} from 'node:crypto'
import {commitSpatial} from '../account-movement/spatial-commit.mjs'
import {commandOK,empty,nowOK,propose,safe,snapshot,validActor,validLedger} from './state.mjs'
const object=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const record=r=>object(r)&&safe(r.revision)&&Object.hasOwn(r,'state')
const validSnapshot=(r,a)=>r?.identity?.accountId===a.accountId&&r.identity.worldId===a.worldId&&r.identity.role===a.role&&
 record(r.world)&&object(r.world.state)&&record(r.assets)&&record(r.estate)
const fail=(status,error)=>({status,data:{error}})
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation

// Preview-only server/domain adapter for the account RPC contract. Not wired
// to any public route until trusted movement and save migration are ready.
// verify is verifyAccountPreview bound to its private config; rpc is
// accountPreviewRpc(config), and rejects stale/revoked nonce in both calls.
export function accountHuntPilot({verify,rpc,position,validateProfile,secret,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function'||typeof position!=='function'||typeof validateProfile!=='function'||typeof secret!=='string'||secret.length<32)throw Error('Missing account hunt dependencies')
 return async (header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_HUNT_PILOT!=='1')return fail(404,'disabled')
  if(!commandOK(c))return fail(400,'invalid')
  const now=clock(),a=verify(header,now)
  if(!validActor(a)||!nowOK(now)||a.expires<=now)return fail(401,'auth')
  for(let attempt=0;attempt<8;attempt++){
   try{
    const at=clock()
    if(!nowOK(at)||!same(a,verify(header,at))||a.expires<=at)return fail(401,'auth')
    const row=await rpc('read',{p_nonce:a.nonce})
    if(!validSnapshot(row,a))return fail(403,'lease')
    const world=structuredClone(row.world.state),s=world.huntV1??empty()
    if(!validLedger(s,a.worldId))return fail(503,'ledger')
    if(!object(row.assets.state)||!object(row.estate.state)||!object(row.assets.state.home)||
      row.assets.state.version!==1||row.estate.state.version!==1||!validateProfile(row.assets.state,row.estate.state,a.role))return fail(409,'profile')
    const assets=structuredClone(row.assets.state)
    const view=()=>({worldId:a.worldId,worldRevision:row.world.revision,assetRevision:row.assets.revision,
      ...snapshot(s,a,c.region??'home',c.seed??0,at)})
    if(c.op==='read')return {status:200,data:view()}
    const p=c.op==='attack'&&c.sequence!==s.actors[a.accountId]?.sequence?await position(a,at):null
    // Weapon must match the admitted actor's saved equipped tool as well
    // as the position source. Never derive location from the client save.
    const reply=propose(s,a,c,assets.home,p?.tool===assets.tool?p:null,at,secret)
    if(!reply.ok)return fail(409,reply.error)
    if(reply.replayed)return {status:200,data:{...view(),replayed:true,...(c.op==='redeem'?{home:assets.home}:{})}}
    if(!validateProfile(assets,row.estate.state,a.role))return fail(409,'profile')
    world.huntV1=s
    // The unchanged assets row is also CAS-checked on a strike, preventing
    // concurrent gear changes from validating a hit against stale equipment.
    // Current SQL pairs require expected+state, so this increments its revision.
    const changed=await commitSpatial(rpc,p,env,{p_nonce:a.nonce,p_operation:randomUUID(),
      p_asset_rev:row.assets.revision,p_assets:assets,p_estate_rev:null,p_estate:null,
      p_world_rev:row.world.revision,p_world:world},c.op==='attack')
    if(changed?.conflict===true)continue
    if(changed?.assetsRevision!==row.assets.revision+1||changed.worldRevision!==row.world.revision+1||
      !safe(changed.estateRevision))return fail(503,'commit')
    return {status:200,data:{...view(),worldRevision:changed.worldRevision,assetRevision:changed.assetsRevision,replayed:false,
      // Only the actor's own updated global assets are returned.
      ...(c.op==='redeem'?{home:assets.home}:{})}}
   }catch(e){return e?.kind==='denied'?fail(403,'lease'):fail(503,'storage')}
  }
  return fail(409,'conflict')
 }
}
