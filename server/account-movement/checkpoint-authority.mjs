import {randomUUID} from 'node:crypto'
import {validActor,safe} from '../account-hunt/state.mjs'
import {quote} from '../../src/world/travel/travel-fares.ts'
import {batchOK,batchKey,applyBatch} from './batch-state.mjs'
import {commandOK,key,initial,settled,validState,move,board,freshness} from './checkpoint-state.mjs'
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation
const fail=(status,error)=>({status,data:{error}})
const allowed=(a,now)=>validActor(a)&&safe(now)&&a.expires>now
const match=(row,a)=>row?.identity?.accountId===a.accountId&&row.identity.worldId===a.worldId&&row.identity.role===a.role
// Stateless alternative, disabled by default. SQL checkpoint is small and
// lease-bound; no local cache, client coordinates or client elapsed time.
export function accountCheckpointAuthority({verify,rpc,validateProfile,clock=Date.now,env=process.env}){
 if([verify,rpc,validateProfile,clock].some(v=>typeof v!=='function'))throw Error('Missing movement dependencies')
 const enabled=()=>process.env.VERCEL_ENV!=='production'&&env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_CHECKPOINT_PILOT==='1'
 const navigation=a=>env.ISLAND_ACCOUNT_HOME_NAVIGATION_PILOT==='1'?a.worldId:undefined
 const read=a=>rpc('movement_read',{p_nonce:a.nonce})
 function checked(r,a){return same(r?.identity,a)&&safe(r.revision)&&(r.revision===0?r.state===null:validState(r.state,a,navigation(a)))}
 const full=async a=>{
  const row=await rpc('read',{p_nonce:a.nonce})
  return match(row,a)&&row.assets?.state&&row.estate?.state&&validateProfile(row.assets.state,row.estate.state,a.role)?row:null
 }
 const view=(s,r)=>({...s.p,mode:s.trip?'travel':'field',trip:s.trip?{to:s.trip.to,readyAt:s.trip.readyAt}:null,nextSequence:s.sequence+1,checkpointRevision:r})
 async function handle(header,c){
  if(!enabled())return fail(404,'disabled')
  const batched=c?.op==='batch'
  if(batched?env.ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT!=='1'||!batchOK(c):!commandOK(c))return fail(400,'invalid')
  const a=verify(header,clock())
  if(!allowed(a,clock()))return fail(401,'auth')
  for(let attempt=0;attempt<5;attempt++){
   try{
    const now=clock()
    if(!allowed(a,now)||!same(a,verify(header,now)))return fail(401,'auth')
    const row=await read(a)
    if(!checked(row,a))return fail(403,'lease')
    if(!row.revision&&c.op!=='start')return fail(409,'start')
    const s=row.revision?settled(row.state,a,now):initial(a,now)
    if(now<s.at)return fail(409,'clock')
    if(c.op==='read'||c.op==='start'&&row.revision)return {status:200,data:view(s,row.revision)}
    if(c.sequence===s.sequence&&s.last===(batched?batchKey(c):key(c)))return {status:200,data:{...view(s,row.revision),replayed:true}}
    let next,assets=null,op=null,assetRev=null
    if(c.op==='start'){
     if(!await full(a))return fail(409,'profile')
     next=s
    }else{
     if(c.sequence!==s.sequence+1)return fail(409,'sequence')
     if(s.trip)return fail(409,'travel')
     if(batched){
      next=applyBatch(s,c,now,navigation(a));if(!next)return fail(429,'rate')
     }else if(c.op==='move'){
      next=move(s,c,now,navigation(a));if(!next)return fail(429,'rate')
     }else{
      const profile=await full(a)
      if(!profile)return fail(409,'profile')
      assets=structuredClone(profile.assets.state)
      const fare=quote(s.p.region,c.to,assets.home)
      if(fare.short||!safe(assets.home.miles-fare.due))return fail(409,'fare')
      next=board(s,a,c,now,fare.due);if(!next)return fail(409,'dock')
      assets.home.miles-=fare.due
      if(!validateProfile(assets,profile.estate.state,a.role))return fail(409,'profile')
      assetRev=profile.assets.revision;op=randomUUID()
     }
    }
    if(!validState(next,a,navigation(a)))return fail(503,'checkpoint')
    const written=await rpc('movement_write',{p_nonce:a.nonce,p_expected:row.revision,p_state:next,p_operation:op,p_asset_rev:assetRev,p_assets:assets})
    if(written?.conflict)continue
    if(written?.revision!==row.revision+1)return fail(503,'commit')
    return {status:200,data:{...view(next,written.revision),replayed:false}}
   }catch(e){return e?.kind==='denied'?fail(403,'lease'):fail(503,'storage')}
  }
  return fail(409,'conflict')
 }
 // Proof for later domain adapters. Spatial action must CAS this exact
 // checkpoint revision in movement_action, never generic commit by itself.
 async function position(a,now){
  if(!enabled()||!allowed(a,now))return null
  const r=await read(a)
  if(!checked(r,a)||!r.revision)return null
  const s=settled(r.state,a,now)
  if(s.trip||now<s.at||now-s.at>freshness)return null
  return {...s.p,worldId:a.worldId,accountId:a.accountId,role:a.role,nonce:a.nonce,generation:a.generation,mode:'field',checkpointRevision:r.revision,tool:r.tool,at:s.at}
 }
 return {handle,position}
}
