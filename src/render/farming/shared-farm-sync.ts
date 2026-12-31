import {islandNow} from '../../island-time.ts'
import {farmSoil} from '../../world/farming/farm-beds.ts'
import {bedsPerField,plotCenters} from '../../world/farming/fields.ts'
import {handOver,type Handover} from '../../world/farming/farm-handover.ts'
import {seedPrices,type Task} from '../../world/farming/meadow.ts'
import {asPlots,type LawnBed} from '../../world/farming/shared-lawn.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import {rice,stage,type Settlement} from '../../world/land/settlement.ts'
import type {Profile} from '../online/profile.ts'

type Soil=Settlement['plots'][number]
type Reply={plots:Soil[],lawn:LawnBed[],rails:number[],revision:number,changed:boolean,now:number,receipts:number[]}
type Work={op:Task,wide:1,crop:number,expected:Soil}
export type WideCommand={op:'read',wide:1}|{op:'rail',wide:1,index:number,set:boolean}|Work&({index:number}|{at:[number,number]})
const whole=(n:unknown,least=0)=>Number.isSafeInteger(n)&&Number(n)>=least

// All beds of 꾸익섬, kept by the server for the whole world. The save only mirrors
// them, so that drawing and walking read them where they always did. Harvests and
// sown seeds come back as counters, which settle a reply that never arrived.
export function sharedFarmSync(profile:Profile,send:(cmd:WideCommand)=>Promise<Reply>,told:(h:Handover)=>void=()=>{}){
 const {state}=profile,home=state.home
 let revision=-1,offset:number|undefined,lawn:FreePlot[]=[]
 const now=()=>offset===undefined?islandNow():Math.round(Date.now()+offset)
 function redeem(counts:number[],first:boolean){
  // Nothing sown before the handover is still owed.
  const kept=first?[...state.receipts.slice(0,3),0,...counts.slice(4)]:state.receipts
  if(!Array.isArray(counts)||counts.length!==8||!counts.every((n,i)=>whole(n,kept[i])))throw Error('invalid farm receipts')
  const more=counts.map((n,i)=>n-kept[i]!),got=more.slice(0,4).reduce((a,b)=>a+b,0)
  more.slice(0,4).forEach((n,i)=>{if(n)home.stock[i]=(home.stock[i]??0)+n})
  home.harvested+=got
  more.slice(4).forEach((n,crop)=>{
   if(!n)return
   const seeds=home.seeds??=[0,0,0],bag=Math.min(n,seeds[crop]??0)
   if(bag)seeds[crop]!-=bag
   home.miles=Math.max(0,home.miles-(n-bag)*seedPrices[crop]!)
  })
  state.receipts=[...counts]
  return more.some(Boolean)
 }
 function mirror(row:Reply){
  home.plots.splice(0,plotCenters.length,...row.plots.slice(0,plotCenters.length))
  home.meadow={beds:row.plots.slice(plotCenters.length).map(p=>p.dug?{...p}:null),rails:[...row.rails]}
  lawn=asPlots(row.lawn)
 }
 async function call(cmd:WideCommand){
  if(!profile.ready())return false
  const sent=Date.now(),row=await send(cmd)
  if(!profile.ready())return false
  if(!whole(row.revision)||!whole(row.now)||row.plots?.length!==plotCenters.length+24||!Array.isArray(row.lawn)||!Array.isArray(row.rails))throw Error('invalid shared farm')
  if(row.revision<revision)return row.changed
  const first=state.receipts.length!==8,credited=redeem(row.receipts,first)
  const given=first?handOver(home,row.revision?bedsPerField:0):undefined
  offset=row.now-(sent+Date.now())/2
  revision=row.revision;mirror(row)
  if(first||credited||row.changed){profile.change();void profile.flush()}
  if(given)told(given)
  return row.changed
 }
 async function ready(){
  if(!profile.ready()&&!profile.locked())await profile.check()
  return profile.ready()
 }
 async function refresh(){if(await ready())await call({op:'read',wide:1})}
 const paid=(crop:number)=>!!home.seeds?.[crop]||home.miles>=seedPrices[crop]!
 function due(op:Task,p:Soil,crop:number,free:boolean){
  const n=stage(p,now())
  return op==='dig'?!p.dug:op==='water'?home.can&&n===0:op==='harvest'?n===3:n<0&&p.dug&&(op!=='plant'||(free?crop!==rice:paid(crop)))
 }
 async function work(op:Task,crop:number,free:boolean,where:{index:number}|{at:[number,number]},look:()=>Soil){
  const {dug,crop:grown,watered}=look(),expected={dug,crop:grown,watered}
  if(!await ready())return false
  if(revision<0)await refresh()
  const p=look()
  if(p.dug!==expected.dug||p.crop!==expected.crop||p.watered!==expected.watered||!due(op,p,crop,free))return false
  return call({op,wide:1,crop:op==='plant'?crop:0,expected,...where})
 }
 return {wide:true,now,refresh,revision:()=>Math.max(0,revision),lawn:()=>lawn,
  apply:({type,i,crop=0}:{type:string,i:number,crop?:number})=>work(type as Task,crop,i<bedsPerField,{index:i},()=>farmSoil(home)[i]!),
  dress:(op:Task,x:number,z:number,crop:number)=>work(op,crop,false,{at:[x,z]},()=>lawn.find(p=>p.x===x&&p.z===z)??{dug:false,crop:-1,watered:-1}),
  rail:async(index:number,set:boolean)=>await ready()&&call({op:'rail',wide:1,index,set})}
}
export const handoverNote=({crops,miles}:Handover)=>'이제 꾸익섬 밭은 모두 함께 쓰는 밭이야!'+
 (crops?' 자라던 작물 '+crops+'개는 가방에 넣었어.':'')+(miles?' 밭을 열 때 낸 '+miles+'마일도 돌려줬어.':'')
