import {worldReach} from '../../world/homes/home-bounds.js'
import type {PublicBody} from './world-presence-client.ts'
export type AccountMoveCommand={op:'move',sequence:number,dx:number,dz:number}
export type AccountMoveReply={status:number,data:unknown}
export type AccountMovementPort={read():Promise<AccountMoveReply>,move(command:AccountMoveCommand):Promise<AccountMoveReply>}
type Foot=Pick<PublicBody,'x'|'y'|'z'|'yaw'>&{region:'home',seed:0,mode:'field',trip:null,nextSequence:number}
const finite=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<worldReach
function accept(reply:AccountMoveReply):Foot|null{
 const v=reply.data as Foot
 return reply.status===200&&v&&v.region==='home'&&v.seed===0&&v.mode==='field'&&v.trip===null&&
  [v.x,v.y,v.z,v.yaw].every(finite)&&Number.isSafeInteger(v.nextSequence)&&v.nextSequence>0?v:null
}
const body=(p:Foot):PublicBody=>({zone:p.region,seed:p.seed,x:p.x,y:p.y,z:p.z,yaw:p.yaw,wave:false,age:0,action:''})
/** Coordinates never originate from the browser. Retry only exact pending input
 * after lost ACK; the server's sequence and elapsed-time limits remain binding. */
export async function authoritativeMovement(port:AccountMovementPort){
 let foot=accept(await port.read()),pending:AccountMoveCommand|undefined,busy=false,failed=false,retries=0
 if(!foot)throw Error('Authoritative starting position unavailable')
 const initial=body(foot)
 return {initial,async step(dx:number,dz:number){
  if(failed)return {kind:'blocked' as const}
  if(busy)return {kind:'idle' as const}
  if(!pending){
   if(!dx&&!dz)return {kind:'idle' as const}
   const scale=Math.max(1,Math.hypot(dx,dz))
   pending={op:'move',sequence:foot!.nextSequence,dx:dx/scale,dz:dz/scale}
  }
  busy=true
  try{
   const reply=await port.move(pending)
   if(reply.status===429||reply.status===503||reply.status===409&&(reply.data as {error?:string})?.error==='busy'){if(++retries<4)return {kind:'retry' as const};failed=true;return {kind:'blocked' as const}}
   const next=accept(reply)
   if(!next||next.nextSequence!==pending.sequence+1){failed=true;return {kind:'blocked' as const}}
   foot=next;pending=undefined;retries=0;return {kind:'confirmed' as const,body:body(foot)}
  }catch{if(++retries<4)return {kind:'retry' as const};failed=true;return {kind:'blocked' as const}}finally{busy=false}
 },pending:()=>!!pending}
}
