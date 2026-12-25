import type {Profile} from '../render/profile.ts'
import type {Settlement} from '../world/settlement.ts'
import type {Journal} from '../world/fishing/catalog/fishing.ts'
import type {BarrelKind,Parcel,Spot} from '../world/gifts/gift-store.js'
export type GiftPreviewReply={changed:boolean,revision:number,profileRevision:number,spots:Record<string,Spot>,waiting:Parcel[],now:number,
 refused?:'gone'|'full'|'taken'|'unavailable'|'conflict',replay?:boolean,home?:Settlement,fish?:Journal}
export type GiftHost={token:string,seat:()=>number,home:()=>Settlement,book:()=>Journal,locked:()=>boolean,profile:Profile,prepare:()=>void}
export function giftPost(host:GiftHost){
 let last:GiftPreviewReply|undefined,line:Promise<unknown>=Promise.resolve()
 async function ask(command:object):Promise<GiftPreviewReply>{
  const response=await fetch('/api/gifts',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(11000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+host.token},body:JSON.stringify(command)})
  if(!response.ok)throw Error('gift unavailable')
  const data=await response.json() as GiftPreviewReply
  if(!Array.isArray(data?.waiting)||!data.spots||!Number.isSafeInteger(data.revision)||!Number.isSafeInteger(data.profileRevision))throw Error('gift response')
  last=data;return data
 }
 const queued=<T>(run:()=>Promise<T>)=>{const next=line.then(run,run);line=next.catch(()=>{});return next}
 const look=()=>queued(async()=>{await ask({op:'read'});return [] as Parcel[]})
 async function perform(command:object){
  if(host.locked())return '저장 상태를 먼저 확인해 줘.'
  host.prepare();const current=await ask({op:'read'})
  const reply=await host.profile.externalGift(profileRevision=>ask({...command,id:crypto.randomUUID(),revision:current.revision,profileRevision}))
  return reply.changed?'':reply.refused==='full'?'보관함이 가득 찼어.':reply.refused==='taken'?'다른 친구가 먼저 가져갔어.':reply.refused==='gone'?'보관함이 옮겨졌어.':'가까이 가서 다시 시도해 줘.'
 }
 return {last:()=>last,look,
  put:(barrel:string,_kind:BarrelKind,good:string,n:number)=>queued(()=>perform({op:'put',barrel,good,n})),
  take:(from:number,seq:number)=>queued(()=>perform({op:'take',from,seq}))}
}
export type GiftPost=ReturnType<typeof giftPost>
