// Local visual-only prediction; only confirmed server foot may authorize
// proximity or become a presence publication. This module has no live wiring.
export const movementSlotMs=250,movementBatchLimit=12
type Pair=readonly [number,number]
export type BatchCommand={op:'batch',sequence:number,steps:Pair[]}
export type Foot={region:string,seed:0,x:number,y:number,z:number,yaw:number,mode:'field',trip:null,nextSequence:number,checkpointRevision:number,checkpointHint?:unknown}
type Reply={status:number,data:unknown}
export type BatchMovementPort={read():Promise<Reply>,send(c:BatchCommand):Promise<Reply>}
export type VisualFoot=Pick<Foot,'region'|'seed'|'x'|'y'|'z'|'yaw'>
type Predict=(foot:VisualFoot,dx:number,dz:number,ms:number)=>VisualFoot
function visualFoot(p:VisualFoot):VisualFoot{const {region,seed,x,y,z,yaw}=p;return {region,seed,x,y,z,yaw}}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
function accept(r:Reply):Foot|null{
 const p=r.data as Foot
 return r.status===200&&p&&typeof p.region==='string'&&p.region.length>0&&p.seed===0&&p.mode==='field'&&p.trip===null&&
 [p.x,p.y,p.z,p.yaw].every(Number.isFinite)&&safe(p.nextSequence)&&p.nextSequence>0&&safe(p.checkpointRevision)&&p.checkpointRevision>0?{...p}:null
}
function quantize(dx:number,dz:number):Pair{
 if(!Number.isFinite(dx)||!Number.isFinite(dz))throw Error('Invalid direction')
 const s=Math.max(1,Math.hypot(dx,dz))
 return [Math.round(dx/s*127),Math.round(dz/s*127)]
}
// Caller samples at a fixed 250ms local cadence and interpolates the visual
// foot each render frame. Stop/start/turns form one bounded queue. On delayed
// or uncertain ACK, pause new prediction until exact retry is resolved.
export async function batchedMovement(port:BatchMovementPort,predict:Predict){
 let confirmed=accept(await port.read())
 if(!confirmed)throw Error('Authoritative start unavailable')
 let visual=visualFoot(confirmed),queue:Pair[]=[],pending:BatchCommand|undefined,busy=false,closed=false
 const predicted=()=>({...visual})
 const authority=()=>!closed&&!busy&&!pending&&!queue.length?{...confirmed!}:null
 function sample(dx:number,dz:number){
  if(closed||busy||pending||queue.length>=movementBatchLimit)return {kind:'blocked' as const}
  const pair=quantize(dx,dz)
  if(!pair[0]&&!pair[1])return {kind:queue.length?'flush' as const:'idle' as const}
  queue.push(pair)
  const s=Math.max(127,Math.hypot(...pair))
  visual=visualFoot(predict({...visual},pair[0]/s,pair[1]/s,movementSlotMs))
  return {kind:queue.length===movementBatchLimit?'flush' as const:'predicted' as const}
 }
 async function flush(action=false){
  if(closed||busy)return {kind:'blocked' as const}
  if(!pending){
   if(!queue.length&&!action)return {kind:'idle' as const}
   pending={op:'batch',sequence:confirmed!.nextSequence,steps:queue.length?queue.map(p=>[...p] as Pair):[[0,0]]}
   queue=[]
  }
  busy=true
  try{
   // Fresh clone protects exact command identity from transport mutation.
   const reply=await port.send(structuredClone(pending))
   if([429,503].includes(reply.status))return {kind:'retry' as const}
   const next=accept(reply)
   if(!next||next.nextSequence!==pending.sequence+1||next.checkpointRevision!==confirmed!.checkpointRevision+1||next.region!==confirmed!.region){
    closed=true;visual=visualFoot(confirmed!);return {kind:'blocked' as const}
   }
   confirmed=next;visual=visualFoot(next);pending=undefined;return {kind:'confirmed' as const}
  }catch{return {kind:'retry' as const}}finally{busy=false}
 }
 return {sample,flush,flushForAction:()=>flush(true),predicted,authority,pending:()=>!!pending,queued:()=>queue.length}
}
