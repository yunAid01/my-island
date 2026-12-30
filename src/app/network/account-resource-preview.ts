import {accountSharedTree} from '../../world/accounts/account-resource-site.ts'
export type ResourceCommand={op:'take',id:string,generation:number}
type Reply={status:number,data:unknown}
export type ResourcePort={read():Promise<Reply>,send(c:ResourceCommand):Promise<Reply>}
export type ResourceView={worldId:string,worldRevision:number,assetRevision:number,id:string,generation:number,until:number,now:number,wood:number,miles:number}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function resourceView(data:unknown,world:string):ResourceView|null{
 const v=data as ResourceView
 return v&&v.worldId===world&&v.id===accountSharedTree.id&&[v.worldRevision,v.assetRevision,v.generation,v.until,v.now,v.wood,v.miles].every(safe)?structuredClone(v):null
}
export function accountResourceClient(port:ResourcePort,world:string){
 let view:ResourceView|null=null,pending:ResourceCommand|undefined,busy=false,stale=true,failed=false,attempts=0
 function ingest(data:unknown){
  const v=resourceView(data,world)
  if(!v||view&&(v.generation<view.generation||v.worldRevision<view.worldRevision||v.assetRevision<view.assetRevision))return false
  view=v;stale=false;return true
 }
 async function read(){
  if(busy||pending||failed)return false
  busy=true
  try{const r=await port.read();if(r.status===401||r.status===403)failed=true
   const ok=r.status===200&&ingest(r.data);if(!ok)stale=true;return ok
  }catch{stale=true;return false}finally{busy=false}
 }
 const ready=()=>!!view&&!stale&&!busy&&!failed&&!pending
 function queue(){
  if(!ready()||view!.until>view!.now)return false
  pending={op:'take',id:accountSharedTree.id,generation:view!.generation};attempts=0;return true
 }
 async function apply(){
  if(!pending||busy||failed)return {kind:'blocked' as const}
  busy=true
  try{
   const command=pending,r=await port.send(structuredClone(command))
   if(r.status===429||r.status>=500)throw Error('Transient resource reply')
   if(r.status===401||r.status===403){failed=true;return {kind:'blocked' as const}}
   if(r.status!==200){pending=undefined;stale=true;return {kind:'denied' as const}}
   if(!ingest(r.data)||view!.generation<=command.generation){failed=true;return {kind:'blocked' as const}}
   pending=undefined;attempts=0;return {kind:'accepted' as const}
  }catch{if(++attempts>=4){failed=true;return {kind:'blocked' as const}}return {kind:'retry' as const}}
  finally{busy=false}
 }
 function cancelUnsent(){if(!pending||busy||attempts!==0)return false;pending=undefined;return true}
 return {read,queue,apply,cancelUnsent,view:()=>view,ready,pending:()=>!!pending,failed:()=>failed}
}
