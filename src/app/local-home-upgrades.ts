import type * as T from 'three'
import {houseDuration,cost} from '../world/construction/catalog.ts'
import {upgradeCost,type Settlement} from '../world/land/settlement.ts'
import {mainHomes} from '../world/homes/main-homes.ts'
import {seatRole} from '../render/online/island-storage.ts'
import {buildingSite,constructionDuration} from '../render/homes/construction.ts'
import {changeWallet} from './local-content-state.ts'
export type HouseJob={from:number,to:number,startedAt:number,finishedAt:number}
type Jobs=[HouseJob|null,HouseJob|null]
type TimerStorage=Pick<Storage,'getItem'|'setItem'>
const key='kkuik.local-content.house-timers.v1'
const safe=(v:unknown):v is HouseJob=>{
 const j=v as HouseJob
 return !!j&&Number.isSafeInteger(j.from)&&j.from>=0&&j.from<3&&j.to===j.from+1&&Number.isSafeInteger(j.startedAt)&&j.startedAt>=0&&j.finishedAt===j.startedAt+houseDuration[j.to]!
}
export function planHouse(s:Settlement,seat:number,now:number){
 if((seat!==0&&seat!==1)||!Number.isSafeInteger(now)||now<0)return null
 const from=s.levels[seat]!,to=from+1
 if(from<0||from>=3)return null
 const price=upgradeCost(from),finishedAt=now+houseDuration[to]!
 if(!Number.isSafeInteger(finishedAt)||s.wood<price.wood||s.miles<price.miles)return null
 return {job:{from,to,startedAt:now,finishedAt},price:cost(price.wood,0,0,price.miles)}
}
export function homeTimers(io:{storage:TimerStorage,purse:()=>Settlement,save:()=>boolean,active:()=>number,now:()=>number,notice:(s:string)=>void}){
 let jobs:Jobs=[null,null]
 try{const raw=JSON.parse(io.storage.getItem(key)??'null');if(Array.isArray(raw)&&raw.length===2)jobs=[safe(raw[0])?raw[0]:null,safe(raw[1])?raw[1]:null]}catch{}
 const persist=(next:Jobs)=>{try{io.storage.setItem(key,JSON.stringify(next));jobs=next;return true}catch{return false}}
 function update(seat:0|1,j:HouseJob|null){
  const next:[HouseJob|null,HouseJob|null]=[...jobs];next[seat]=j;return persist(next)
 }
 function start(seat:number){
  if(seat!==io.active()||(seat!==0&&seat!==1)||jobs[seat])return false
  const s=io.purse(),p=planHouse(s,seat,io.now());if(!p||!changeWallet(s,p.price,-1))return false
  if(!io.save()){changeWallet(s,p.price);return false}
  if(!update(seat,p.job)){changeWallet(s,p.price);io.save();return false}
  io.notice('집 증축을 시작했어요. 게임을 꺼도 시간이 흘러요.');return true
 }
 function tick(){
  for(const seat of [0,1] as const){const j=jobs[seat];if(!j||io.now()<j.finishedAt)continue
   const s=io.purse(),level=s.levels[seat]!
   if(level===j.from){s.levels[seat]=j.to;if(!io.save()){s.levels[seat]=level;continue}io.notice('집 증축 완료! 넓어진 집에 들어가 보세요.')}
   // Recovery if the level was already saved before timers could be cleared.
   if(s.levels[seat]!>=j.to)update(seat,null)
  }
 }
 return {start,tick,job:(seat:number)=>jobs[seat]??undefined,remaining:(seat:number)=>jobs[seat]?Math.max(0,jobs[seat]!.finishedAt-io.now()):undefined}
}
export function houseWorksite(layer:T.Group,timers:ReturnType<typeof homeTimers>){
 const views:Partial<Record<0|1,ReturnType<typeof buildingSite>>>={}
 return (seconds:number)=>{
  for(const seat of [0,1] as const){const pending=timers.job(seat)
   if(!pending){views[seat]?.(constructionDuration);continue}
   const lot=mainHomes[seatRole(seat)]!,view=views[seat]??=buildingSite(layer)
   // Reuse the actual game's grounded scaffold and cable lift in a continuous
   // forward/back work cycle rather than an instant replacement or teleport.
   const phase=3.08+(1-Math.cos(seconds*Math.PI*2/5))*.885
   view(phase,lot.x,lot.z,lot.angle)
  }
 }
}