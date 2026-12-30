// Preview-only controller; public pose must come from accepted checkpoint.
import {batchedMovement,movementSlotMs,type BatchMovementPort,type VisualFoot} from '../network/account-batched-movement.ts'
import {accountHomePass,staticAccountWalk} from '../../world/accounts/account-home-movement.ts'
import {accountHousePass} from '../../world/accounts/account-home-navigation.ts'
import type {AccountWorld} from '../../world/residents/club/world-roster.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import type {PublicBody} from '../network/world-presence-client.ts'
type Away={region:'lava',pass:typeof accountHomePass}
const pose=(p:VisualFoot):PublicBody=>({zone:p.region==='lava'?'lava':'home',seed:0,x:p.x,y:p.y,z:p.z,yaw:p.yaw,wave:false,action:'',age:0})
const predict=(pass:typeof accountHomePass,region:'home'|'lava')=>(p:VisualFoot,dx:number,dz:number,ms:number):VisualFoot=>{
 if(p.region!==region)throw Error('Unexpected region')
 return staticAccountWalk({...p,region},dx,dz,ms,(_,x,z)=>pass(x,z))
}
export async function accountBatchRenderMotion(port:BatchMovementPort,clock=()=>performance.now(),world?:AccountWorld,away?:Away){
 const pass=away?.pass??(world?(x:number,z:number)=>accountHousePass(world,x,z):accountHomePass)
 const region=away?.region??'home',m=await batchedMovement(port,predict(pass,region)),initial=m.authority()
 if(initial?.region!==region)throw Error('Invalid arrival checkpoint')
 let from=m.predicted(),to=from,at=clock(),busy=false,retries=0,retryAt=0,greeting=false,work=false,dead=false
 const visual=(now=clock())=>{
  const t=Math.max(0,Math.min(1,(now-at)/movementSlotMs))
  const x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t
  // No visual interpolation across a static blocked corner.
  if(!pass(x,z))return t<1?{...from}:{...to}
  return {...to,x,z,y:walkingGround(region,0,x,z)??to.y,yaw:from.yaw+Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw))*t}
 }
 function target(now:number){from=visual(now);to=m.predicted();at=now}
 const askGreeting=()=>{greeting=true}
 const askWork=()=>{work=true}
 async function step(dx:number,dz:number){
  if(dead)return {kind:'blocked' as const}
  if(busy||clock()<retryAt)return {kind:'idle' as const}
  busy=true
  try{
   const now=clock(),isGreeting=greeting,isWork=work
   let result
   if(isGreeting||isWork)result=await m.flushForAction()
   else if(m.pending())result=await m.flush()
   else{
    const sample=m.sample(dx,dz)
    if(sample.kind==='predicted'||sample.kind==='flush')target(now)
    if(sample.kind!=='flush')return {kind:sample.kind}
    result=await m.flush()
   }
   if(result.kind==='retry'){
    if(++retries>=4){dead=true;return {kind:'blocked' as const}}
    retryAt=clock()+250*2**(retries-1);return {kind:'retry' as const}
   }
   if(result.kind==='blocked'){dead=true;return {kind:'blocked' as const}}
   if(result.kind!=='confirmed')return {kind:'idle' as const}
   retries=0;retryAt=0;target(clock())
   const foot=m.authority()
   if(!foot||foot.region!==region){dead=true;return {kind:'blocked' as const}}
   if(isGreeting)greeting=false;if(isWork)work=false
   return {kind:'confirmed' as const,body:pose(foot),hint:foot.checkpointHint,greet:isGreeting,work:isWork}
  }catch{dead=true;return {kind:'blocked' as const}}finally{busy=false}
 }
 const settled=()=>!dead&&!busy&&!greeting&&!work&&m.authority()!==null
 return {initial:pose(initial),step,askGreeting,askWork,settled,authority:m.authority,planning:()=>pose(m.predicted()),visual:()=>pose(visual())}
}
