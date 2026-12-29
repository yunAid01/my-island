import {readTrees,treeNews} from '../../world/timber/mail.ts'
import type {Wire} from '../build/share.ts'

// A forest as the others on this island know it.
export type Woods={
 zone:()=>string|undefined,
 cuts:()=>(readonly [slot:number,until:number])[],
 hear:(slot:number,until:number,yaw?:number)=>void
}
const again=40000
// Ask everyone here once on arrival and now and then after; tell them at once
// when a tree comes down.
export function shareTrees(wire:Wire|null|undefined,woods:()=>Woods,now:()=>number){
 let zone:string|undefined,next=0
 const asked=new Map<number,number>()
 wire?.visits((from,raw)=>{
  const mail=readTrees(raw),here=woods()
  if(!mail||mail.zone!==here.zone())return
  const t=now()
  if(mail.kind==='trees-ask'){const news=treeNews(mail.zone,here.cuts(),t);if(news)wire.visit(from,news);return}
  for(let i=0;i<mail.cuts.length;i+=2)here.hear(mail.cuts[i]!,t+mail.cuts[i+1]!*1000,mail.fell)
 })
 return {
  felled(slot:number,until:number,yaw:number){
   const at=woods().zone(),news=at&&treeNews(at,[[slot,until]],now(),yaw)
   if(news)for(const {role} of wire?.others()??[])wire!.visit(role,news)
  },
  tick(){
   const t=now()
   if(!wire||t<next&&zone===woods().zone())return
   next=t+500
   const at=woods().zone(),here=wire.others().map(p=>p.role)
   if(at!==zone){zone=at;asked.clear()}
   for(const role of asked.keys())if(!here.includes(role))asked.delete(role)
   if(at)for(const role of here)if(t>=(asked.get(role)??0)&&wire.visit(role,{kind:'trees-ask',zone:at}))asked.set(role,t+again+role*900)
  }
 }
}
export type TreeShare=ReturnType<typeof shareTrees>
