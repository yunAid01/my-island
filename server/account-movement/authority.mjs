import {validActor,safe} from '../account-hunt/state.mjs'
import {dockSpawn,plazaSpawn,walk,regions} from './ground.mjs'
import {payCrossing,priorTrip} from './travel.mjs'
const leaseTtl=2000,fresh=4000,maxStep=250,minStep=50
const exact=(v,keys)=>v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation
const fail=(status,error)=>({status,data:{error}})
const permitted=(a,now)=>validActor(a)&&safe(now)&&a.expires>now
function commandOK(c){
 if(exact(c,['op'])&&c.op==='read')return true
 if(!safe(c?.sequence)||!safe(c.sequence+1)||c.sequence===0)return false
 if(c.op==='board')return exact(c,['op','sequence','to'])&&regions.includes(c.to)
 return exact(c,['op','sequence','dx','dz'])&&c.op==='move'&&[c.dx,c.dz].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1)
}
const key=c=>JSON.stringify(c.op==='board'?[c.op,c.sequence,c.to]:[c.op,c.sequence,c.dx,c.dz])
// Local preview authority. Sticky room process only. No public route and no
// client-supplied elapsed time/coordinates/region/weapon. Only discrete
// crossings write durable travel receipt + account fare, not walking packets.
export function accountMovementAuthority({verify,rpc,validateProfile,clock=Date.now,env=process.env}){
 if([verify,rpc,validateProfile,clock].some(v=>typeof v!=='function'))throw Error('Missing authority dependencies')
 const sessions=new Map(),busy=new Set()
 const enabled=()=>process.env.VERCEL_ENV!=='production'&&env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_MOVEMENT_PILOT==='1'
 function view(s,now){
  if(s.trip&&now>=s.trip.readyAt){
   s.p=dockSpawn(s.trip.to,s.a.role);s.trip=null;s.lastAt=now
  }
  return {...s.p,mode:s.trip?'travel':'field',trip:s.trip?{to:s.trip.to,readyAt:s.trip.readyAt}:null,nextSequence:s.sequence+1}
 }
 async function validate(a,s,now){
  const row=await rpc('read',{p_nonce:a.nonce})
  if(row?.identity?.accountId!==a.accountId||row.identity.worldId!==a.worldId||row.identity.role!==a.role||
   !row.assets?.state||!row.estate?.state||!row.world?.state||!validateProfile(row.assets.state,row.estate.state,a.role))return null
  if(s){s.checkedAt=now;s.tool=row.assets.state.tool;return s}
  const trip=priorTrip(row,a)
  const p=trip?dockSpawn(trip.from,a.role):plazaSpawn(a.role)
  const entry={a,p,tool:row.assets.state.tool,checkedAt:now,lastAt:now,sequence:trip?.sequence??0,last:trip?key({op:'board',sequence:trip.sequence,to:trip.to}):null,trip}
  sessions.set(a.accountId,entry);return entry
 }
 async function handle(header,c){
  if(!enabled())return fail(404,'disabled')
  if(!commandOK(c))return fail(400,'invalid')
  const now=clock(),a=verify(header,now)
  if(!permitted(a,now))return fail(401,'auth')
  if(busy.has(a.accountId))return fail(409,'busy')
  busy.add(a.accountId)
  try{
   // At most one record per account, bounded by the nine admitted identities.
   for(const [id,s] of sessions)if(s.a.expires<=now)sessions.delete(id)
   let s=sessions.get(a.accountId)
   if(!same(s?.a,a))s=undefined
   if(!s||now-s.checkedAt>=leaseTtl)s=await validate(a,s,now)
   if(!s)return fail(403,'lease')
   if(now<s.lastAt)return fail(409,'clock')
   view(s,now)
   if(c.op==='read')return {status:200,data:view(s,now)}
   if(c.sequence===s.sequence&&s.last===key(c))return {status:200,data:{...view(s,now),replayed:true}}
   if(c.sequence!==s.sequence+1)return fail(409,'sequence')
   if(s.trip)return fail(409,'travel')
   if(c.op==='move'){
    const elapsed=now-s.lastAt
    if(elapsed<minStep)return fail(429,'rate')
    s.p=walk(s.p,c.dx,c.dz,Math.min(elapsed,maxStep))
   }else{
    const result=await payCrossing({a,p:s.p,command:c,rpc,now,validateProfile})
    if(!result.trip)return fail(409,result.error)
    s.trip=result.trip
   }
   s.sequence=c.sequence;s.last=key(c);s.lastAt=now
   return {status:200,data:{...view(s,now),replayed:false}}
  }catch(e){return e?.kind==='denied'?fail(403,'lease'):fail(503,'storage')}
  finally{busy.delete(a.accountId)}
 }
 // Only account domain adapters call these scoped position functions after
 // their own active lease/profile checks. No HTTP trusted pose token.
 function trustedPosition(a,now,home){
  const s=sessions.get(a.accountId)
  if(!enabled()||!permitted(a,now)||!same(s?.a,a)||busy.has(a.accountId)||now<s.lastAt)return null
  view(s,now)
  if(s.trip||(s.p.region==='home')!==home||now-s.lastAt>fresh)return null
  return {...s.p,worldId:a.worldId,accountId:a.accountId,role:a.role,nonce:a.nonce,generation:a.generation,tool:s.tool,at:s.lastAt,mode:'field'}
 }
 return {handle,position:(a,now)=>trustedPosition(a,now,false),farmPosition:(a,now)=>trustedPosition(a,now,true)}
}
