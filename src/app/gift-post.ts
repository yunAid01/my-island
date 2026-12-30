import {islandNow} from '../island-time.ts'
import {islandStorage} from '../render/online/island-storage.ts'
import {memberFetch} from '../render/hud/session-over.ts'
import {emptyGifts,giftCommand,validGifts,type BarrelKind,type GiftCommand,type GiftReply,type Gifts,type Spot} from '../world/gifts/gift-store.js'
import {giftLog,packGift,receiveGifts,settleGift} from '../world/gifts/gift-bag.ts'
import type {Settlement} from '../world/land/settlement.ts'
import type {Journal} from '../world/fishing/catalog/fishing.ts'

export type GiftHost={
 token:string,seat:()=>number,home:()=>Settlement,book:()=>Journal,locked:()=>boolean,
 // Saves the bag and waits until it is really stored. False means "not yet".
 save:()=>Promise<boolean>
}
const cache='kkuik.gifts.v1'
const offline='선물 보관함에 연결하지 못했어. 잠시 뒤에 다시 시도해 줘.'
// Moves gifts between a bag and the barrels. One errand runs at a time, and a
// gift only leaves for the barrel once the bag without it has been saved.
export function giftPost(host:GiftHost){
 let last:GiftReply|undefined,line:Promise<unknown>=Promise.resolve()
 const bag=()=>({home:host.home(),book:host.book()})
 function local(command:GiftCommand):GiftReply{
  let store:Gifts=emptyGifts()
  try{const old=JSON.parse(islandStorage.getItem(cache)??'null');if(validGifts(old))store=old}catch{ /* start empty */ }
  const {write,result}=giftCommand(store,host.seat(),command,islandNow())
  if(write)islandStorage.setItem(cache,JSON.stringify(store))
  return result
 }
 async function ask(command:GiftCommand):Promise<GiftReply>{
  if(!host.token)return local(command)
  const reply=await memberFetch(host.token,'/api/profile',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(11000),
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+host.token},body:JSON.stringify(command)})
  if(!reply.ok)throw Error(offline)
  const data=await reply.json() as GiftReply
  if(!Array.isArray(data?.waiting)||!Array.isArray(data.mine)||!data.spots||!Number.isSafeInteger(data.put))throw Error(offline)
  return data
 }
 // Tell the barrels only about gifts that are truly stored, so a save that is
 // still on its way can never make them forget a gift too early.
 let seen=0
 async function store(){
  const now=giftLog(host.home()).seen
  if(!await host.save())return false
  seen=now;return true
 }
 // Gifts already marked as mine go into the bag; the save remembers the turn.
 async function settle(reply:GiftReply){
  last=reply
  if(host.locked())return []
  const got=receiveGifts(bag(),reply.mine)
  if(got.length)await store()
  return got
 }
 async function deliver(){
  let refused:GiftReply['refused']
  while(giftLog(host.home()).out.length){
   if(host.locked()||!await store())throw Error(offline)
   const next=giftLog(host.home()).out[0]!
   const reply=await ask({op:'giftPut',seen,...next})
   refused=reply.refused??refused
   settleGift(bag(),next.seq,!!reply.refused)
   await store();await settle(reply)
  }
  return refused
 }
 const errand=<Result>(run:()=>Promise<Result>)=>{const next=line.then(run,run);line=next.catch(()=>{});return next}
 const spots=()=>{
  const mine:Partial<Record<BarrelKind,Spot>>={}
  for(const item of host.home().decor??[])if(item.length===4&&(item[0]==='fishtub'||item[0]==='fruitcrate'||item[0]==='cropbarrel'||item[0]==='fieldbasket'))mine[item[0]]=[item[1],item[2],item[3]]
  return mine
 }
 const look=()=>errand(async()=>{if(!host.locked())await store();const got=await settle(await ask({op:'giftRead',seen,spots:spots()}));await deliver();return got})
 return {
  last:()=>last,look,
  put:(barrel:string,kind:BarrelKind,good:string,n:number)=>errand(async()=>{
   if(host.locked())return '저장 상태를 먼저 확인해 줘.'
   const packed=packGift(bag(),barrel,kind,good,n,last?.put??0)
   if(typeof packed==='string')return packed
   const refused=await deliver()
   return refused==='full'?'보관함이 가득 찼어. 넣으려던 건 가방에 그대로 있어.':refused?'보관함이 치워졌어. 넣으려던 건 가방에 그대로 있어.':''
  }),
  take:(from:number,seq:number)=>errand(async()=>{
   if(host.locked())return '저장 상태를 먼저 확인해 줘.'
   const reply=await ask({op:'giftTake',seen,from,seq})
   await settle(reply)
   return reply.refused==='taken'?'조금 전에 다른 사람이 꺼내 갔어.':reply.refused?'받은 선물을 먼저 정리하는 중이야. 잠시 뒤에 다시 꺼내 줘.':''
  })
 }
}
export type GiftPost=ReturnType<typeof giftPost>
