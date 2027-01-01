import {islandNow} from '../../island-time.ts'
import {farmSoil} from '../../world/farming/farm-beds.ts'
import {bedsPerField,plotCenters} from '../../world/farming/fields.ts'
import {handOver,type Handover} from '../../world/farming/farm-handover.ts'
import {seedPrices,type Task} from '../../world/farming/meadow.ts'
import {asPlots,type LawnBed} from '../../world/farming/shared-lawn.ts'
import {orchardAction,orchardSites,type FruitTree,type Orchard} from '../../world/farming/orchard.ts'
import {groveCounts,handOrchard,mirrorGrove,ownTrees,payGrove,type GroveHandover} from '../../world/farming/orchard-handover.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import {rice,stage,type Settlement} from '../../world/land/settlement.ts'
import type {Profile} from '../online/profile.ts'

type Soil=Settlement['plots'][number]
type Reply={plots:Soil[],lawn:LawnBed[],rails:number[],trees:Orchard['trees'],moved:number[],revision:number,changed:boolean,now:number,receipts:number[]}
type Work={op:Task,wide:2,crop:number,expected:Soil}
export type WideCommand={op:'read',wide:2}|{op:'move',wide:2,trees:Orchard['trees']}|{op:'rail',wide:2,index:number,set:boolean}|
 {op:'tree',wide:2,act:TreeWork,index:number,kind:number,expected:FruitTree|null}|Work&({index:number}|{at:[number,number]})
export type TreeWork='plant'|'store'|'pick'|'chop'
/** What a first visit brought home; `farm` is missing where that was settled before. */
export type Welcome={farm?:Handover,grove:GroveHandover}
const whole=(n:unknown,least=0)=>Number.isSafeInteger(n)&&Number(n)>=least

// All beds and the orchard of 꾸익섬, kept by the server for the whole world. The save only mirrors
// them, so that drawing and walking read them where they always did. Harvests and
// sown seeds come back as counters, which settle a reply that never arrived.
export function sharedFarmSync(profile:Profile,send:(cmd:WideCommand)=>Promise<Reply>,told:(h:Welcome)=>void=()=>{}){
 const {state}=profile,home=state.home
 let revision=-1,offset:number|undefined,lawn:FreePlot[]=[]
 const now=()=>offset===undefined?islandNow():Math.round(Date.now()+offset)
 function redeem(counts:number[],moved:readonly number[],farmed:boolean):Welcome|boolean{
  // Nothing sown or planted before the handover is still owed.
  const had=state.receipts.length,farm=had<8,grove=had<groveCounts
  const kept=Array.isArray(counts)?counts.map((n,i)=>i<had?state.receipts[i]!:i>=4&&i<16?n:0):[]
  if(kept.length!==groveCounts||!counts.every((n,i)=>whole(n,kept[i])))throw Error('invalid farm receipts')
  const more=counts.map((n,i)=>n-kept[i]!),got=more.slice(0,4).reduce((a,b)=>a+b,0)
  more.slice(0,4).forEach((n,i)=>{if(n)home.stock[i]=(home.stock[i]??0)+n})
  home.harvested+=got
  more.slice(4,8).forEach((n,crop)=>{
   if(!n)return
   const seeds=home.seeds??=[0,0,0],bag=Math.min(n,seeds[crop]??0)
   if(bag)seeds[crop]!-=bag
   home.miles=Math.max(0,home.miles-(n-bag)*seedPrices[crop]!)
  })
  const given=grove?{farm:farm?handOver(home,farmed?bedsPerField:0):undefined,grove:handOrchard(home,moved,now())}:undefined
  payGrove(home,more)
  state.receipts=[...counts]
  return given??more.some(Boolean)
 }
 function mirror(row:Reply){
  home.plots.splice(0,plotCenters.length,...row.plots.slice(0,plotCenters.length))
  home.meadow={beds:row.plots.slice(plotCenters.length).map(p=>p.dug?{...p}:null),rails:[...row.rails]}
  lawn=asPlots(row.lawn);mirrorGrove(home,row.trees)
 }
 async function call(cmd:WideCommand){
  if(!profile.ready())return false
  // One's own trees are offered first: any other answer would already count as the handover.
  if(cmd.op!=='move'&&state.receipts.length<groveCounts){await refresh();if(state.receipts.length<groveCounts)return false}
  const sent=Date.now(),row=await send(cmd)
  if(!profile.ready())return false
  if(!whole(row.revision)||!whole(row.now)||row.plots?.length!==plotCenters.length+24||!Array.isArray(row.lawn)||!Array.isArray(row.rails)||row.trees?.length!==orchardSites.length||!Array.isArray(row.moved))throw Error('invalid shared farm')
  if(row.revision<revision)return row.changed
  const before={offset,revision}
  offset=row.now-(sent+Date.now())/2;revision=row.revision
  let credited:Welcome|boolean
  // Trees that only now opened the shared farm say nothing about its beds.
  const farmed=row.revision>(cmd.op==='move'&&row.changed?1:0)
  try{credited=redeem(row.receipts,row.moved,farmed)}catch(e){({offset,revision}=before);throw e}
  mirror(row)
  if(credited||row.changed){profile.change();void profile.flush()}
  if(typeof credited==='object')told(credited)
  return row.changed
 }
 async function ready(){
  if(!profile.ready()&&!profile.locked())await profile.check()
  return profile.ready()
 }
 // The first look also offers one's own trees to the places that are still empty.
 async function refresh(){
  if(await ready())await call(state.receipts.length<groveCounts?{op:'move',wide:2,trees:ownTrees(home)}:{op:'read',wide:2})
 }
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
  return call({op,wide:2,crop:op==='plant'?crop:0,expected,...where})
 }
 const standing=(i:number)=>home.orchard?.trees[i]??null
 async function tree(act:TreeWork,index:number,kind:number){
  const seen=JSON.stringify(standing(index))
  if(!await ready())return false
  if(revision<0)await refresh()
  const t=standing(index),draft=structuredClone(home)
  return JSON.stringify(t)===seen&&!orchardAction(draft,act,index,kind,now())&&call({op:'tree',wide:2,act,index,kind:t?.kind??kind,expected:t})
 }
 return {wide:true,now,refresh,revision:()=>Math.max(0,revision),lawn:()=>lawn,
  apply:({type,i,crop=0}:{type:string,i:number,crop?:number})=>work(type as Task,crop,i<bedsPerField,{index:i},()=>farmSoil(home)[i]!),
  dress:(op:Task,x:number,z:number,crop:number)=>work(op,crop,false,{at:[x,z]},()=>lawn.find(p=>p.x===x&&p.z===z)??{dug:false,crop:-1,watered:-1}),
  rail:async(index:number,set:boolean)=>await ready()&&call({op:'rail',wide:2,index,set}),
  tree}
}
export const handoverNote=({farm,grove}:Welcome)=>(farm?'이제 꾸익섬 밭과 과수원은 모두 함께 써!':'이제 과수원 열두 자리는 모두 함께 써!')+
 (farm?.crops?' 자라던 작물 '+farm.crops+'개는 가방에 넣었어.':'')+(grove.moved?' 네 나무 '+grove.moved+'그루를 옮겨 심었어.':'')+
 (grove.seeds?' 자리가 겹친 '+grove.seeds+'그루는 씨앗으로 돌려줬어.':'')+
 (farm?.miles||grove.miles?' 넓힐 때 낸 '+((farm?.miles??0)+grove.miles)+'마일도 돌려줬어.':'')
