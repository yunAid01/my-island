// Every bed of 꾸익섬 is worked by the whole world: the 36 laid-out ones, whatever
// is dug on the open lawn, and the fences. One document holds them, so two hands on
// one bed are settled by its revision. Only `wide` commands know all of it; a page
// opened before 2026-12-31 still sees and works the first four beds, and one that
// says `wide:1` (before 2027-01-01) does not know the orchard.
import {groveCounts,groveSize,validGrove,validTreeWork,workGrove} from './shared-orchard.js'

export const wideBeds=36,lawnLimit=48,railCount=26,freeBeds=4
const growth=[45000,75000,120000,150000],rice=3
const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const only=(v,...keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&
 Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export const soil=(p,crops=rice)=>only(p,'dug','crop','watered')&&typeof p.dug==='boolean'&&
 integer(p.crop,-1,crops)&&integer(p.watered,-1)&&(p.crop<0?p.watered===-1:p.dug)
const bare=()=>({dug:false,crop:-1,watered:-1})
// Harvests by crop, then seeds sown by crop. Both are paid out in the member's own save.
const counts=row=>Array.from({length:groveCounts},(_,i)=>row?.[i]??0)
const works=['dig','plant','water','harvest','restore']

export function validWide(c){
 if(c?.wide!==1&&c?.wide!==2)return false
 if(c.op==='move'||c.op==='tree')return c.wide===2&&validTreeWork(c)
 if(c.op==='read')return only(c,'op','wide')
 if(c.op==='rail')return only(c,'op','wide','index','set')&&integer(c.index,0,railCount-1)&&typeof c.set==='boolean'
 if(!works.includes(c.op)||!integer(c.crop,0,rice)||!soil(c.expected))return false
 if(Object.hasOwn(c,'at'))return only(c,'op','wide','at','crop','expected')&&Array.isArray(c.at)&&c.at.length===2&&c.at.every(Number.isSafeInteger)
 return only(c,'op','wide','index','crop','expected')&&integer(c.index,0,wideBeds-1)
}
function checked(farm){
 const {plots,lawn=[],rails=[],trees}=farm
 if(trees!==undefined&&!validGrove(trees))throw Error('Invalid orchard')
 if(!Array.isArray(plots)||![4,wideBeds].includes(plots.length)||!plots.every(p=>soil(p))||
  !Array.isArray(lawn)||lawn.length>lawnLimit||!lawn.every(p=>only(p,'x','z','crop','watered')&&integer(p.crop,-1,rice))||
  !Array.isArray(rails)||!rails.every(i=>integer(i,0,railCount-1)))throw Error('Invalid farm')
}
/** One step of one bed; the next soil, or nothing where it is not that bed's turn. */
function step(p,op,crop,now){
 if(op==='dig')return p.dug?undefined:{...bare(),dug:true}
 if(op==='restore')return p.dug&&p.crop<0?bare():undefined
 if(op==='plant')return p.dug&&p.crop<0?{...p,crop}:undefined
 if(op==='water')return p.crop>=0&&p.watered<0?{...p,watered:now+900}:undefined
 return p.crop>=0&&p.watered>=0&&now-p.watered>=growth[p.crop]?{...bare(),dug:true}:undefined
}
/** `fits` asks the map whether a new bed may lie there, next to the ones given. */
export function wideFarm(data,seat,command,seats,fits,now=Date.now()){
 const {op,index,at,crop,expected}=command
 const farm=data.farm?structuredClone(data.farm):{plots:[],receipts:Array.from({length:seats},()=>[]),revision:0}
 if(data.farm)checked(farm)
 while(farm.plots.length<wideBeds)farm.plots.push(bare())
 farm.receipts=farm.receipts.map(counts);farm.lawn??=[];farm.rails??=[]
 farm.trees??=Array(groveSize).fill(null)
 let changed=false
 const pay=(was)=>{
  if(op==='harvest')farm.receipts[seat][was.crop]++
  if(op==='plant'&&!(index<freeBeds))farm.receipts[seat][4+crop]++
 }
 if(op==='rail'){
  changed=farm.rails.includes(index)!==command.set
  if(changed)farm.rails=command.set?[...farm.rails,index]:farm.rails.filter(i=>i!==index)
 }else if(op==='tree'||op==='move')changed=workGrove(farm,seat,command,now)
 else if(op!=='read'){
  const j=at?farm.lawn.findIndex(p=>p.x===at[0]&&p.z===at[1]):-1
  const was=!at?farm.plots[index]:j<0?bare():{dug:true,crop:farm.lawn[j].crop,watered:farm.lawn[j].watered}
  const same=['dug','crop','watered'].every(k=>expected[k]===was[k]),paddy=op==='plant'&&crop===rice&&index<freeBeds
  const next=same&&!paddy?step(was,op,crop,now):undefined
  if(next&&!at){farm.plots[index]=next;changed=true}
  if(next&&at){
   const bed={x:at[0],z:at[1],crop:next.crop,watered:next.watered}
   if(j>=0){farm.lawn.splice(j,1,...next.dug?[bed]:[]);changed=true}
   else if(farm.lawn.length<lawnLimit&&fits(farm.lawn,{x:bed.x,z:bed.z})){farm.lawn.push(bed);changed=true}
  }
  if(changed)pay(was)
 }
 if(changed){farm.revision++;data.farm=farm}
 const {revision,plots,lawn,rails,receipts,trees,moved}=farm,mine=receipts[seat]
 const grove=command.wide===2?{receipts:mine,trees,moved:moved?.[seat]??[]}:{receipts:mine.slice(0,8)}
 return {write:changed,result:{changed,now,revision,plots,lawn,rails,...grove}}
}
