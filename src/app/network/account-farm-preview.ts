import {stage,type Settlement} from '../../world/land/settlement.ts'
export type FarmOp='dig'|'plant'|'water'|'harvest'
export type FarmCommand={op:FarmOp,index:number,revision:number,crop?:number}
export type SupplyCommand={op:'supply',revision:number}&({item:'seed',crop:number}|{item:'can'|'shovel'})
export type FarmPort={read():Promise<{status:number,data:unknown}>,send(c:FarmCommand):Promise<{status:number,data:unknown}>,
 supply?(c:SupplyCommand):Promise<{status:number,data:unknown}>}
export type FarmView={worldId:string,worldRevision:number,assetRevision:number,revision:number,plots:Settlement['plots'],
 phases:number[],now:number,seeds:number[],stock:number[],miles:number,hasCan?:boolean,equipped?:''|'can'|'shovel'}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function farmView(data:unknown,worldId:string):FarmView|null{
 const v=data as FarmView
 if(!v||v.worldId!==worldId||![v.worldRevision,v.assetRevision,v.revision,v.now,v.miles].every(safe)||
 (('hasCan' in v||'equipped' in v)&&(typeof v.hasCan!=='boolean'||!['','shovel','can'].includes(v.equipped!)||v.equipped==='can'&&!v.hasCan))||
 !Array.isArray(v.plots)||v.plots.length!==4||Object.keys(v.plots).length!==4||!v.plots.every(p=>p&&typeof p.dug==='boolean'&&[-1,0,1,2,3].includes(p.crop)&&
  Number.isSafeInteger(p.watered)&&p.watered>=-1&&(p.crop<0?p.watered===-1:p.dug))||
 !Array.isArray(v.phases)||v.phases.length!==4||Object.keys(v.phases).length!==4||!v.phases.every((p,i)=>p===stage(v.plots[i]!,v.now))||
 ![v.seeds,v.stock].every(a=>Array.isArray(a)&&[3,4].includes(a.length)&&Object.keys(a).length===a.length&&a.every(safe)))return null
 return structuredClone(v)
}
export function accountFarmClient(port:FarmPort,worldId:string){
 let view:FarmView|null=null,pending:FarmCommand|undefined,busy=false,stale=true,failed=false,attempts=0
 function ingest(data:unknown){
  const v=farmView(data,worldId)
  if(!v||view&&(v.revision<view.revision||v.worldRevision<view.worldRevision||v.assetRevision<view.assetRevision))return false
  view=v;stale=false;return true
 }
 async function read(){
  if(busy||pending||failed)return false
  busy=true
  try{const r=await port.read();if(r.status===401||r.status===403)failed=true
   const ok=r.status===200&&ingest(r.data);if(!ok)stale=true;return ok
  }catch{stale=true;return false}finally{busy=false}
 }
 function queue(c:FarmCommand){
  if(!view||stale||failed||busy||pending||c.revision!==view.revision)return false
  pending=structuredClone(c);attempts=0;return true
 }
 async function apply(){
  if(!pending||busy||failed)return {kind:'blocked' as const}
  busy=true
  try{
   const command=pending,r=await port.send(structuredClone(command))
   if(r.status===429||r.status>=500)throw Error('Transient farm reply')
   if(r.status===401||r.status===403){failed=true;return {kind:'blocked' as const}}
   if(r.status!==200){pending=undefined;stale=true;return {kind:'denied' as const}}
   if(!ingest(r.data)||view!.revision<=command.revision){failed=true;return {kind:'blocked' as const}}
   pending=undefined;attempts=0;return {kind:'accepted' as const,command}
  }catch{if(++attempts>=4){failed=true;return {kind:'blocked' as const}}return {kind:'retry' as const}}
  finally{busy=false}
 }
 // Only a command never submitted may be discarded. A lost ACK must
 // preserve exact pending intent until an authoritative reply.
 function cancelUnsent(){if(!pending||busy||attempts!==0)return false;pending=undefined;return true}
 return {read,queue,apply,cancelUnsent,view:()=>view,ready:()=>!!view&&!stale&&!busy&&!failed&&!pending,pending:()=>!!pending,failed:()=>failed}
}
