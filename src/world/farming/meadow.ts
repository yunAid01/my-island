import {perform,type Settlement} from '../land/settlement.ts'

type Soil={crop:number,watered:number,dug:boolean}
type Point={x:number,z:number}
export type Meadow={beds:(Soil|null)[],rails:number[]}
export type Task='dig'|'restore'|'plant'|'water'|'harvest'
export const seedPrices=[5,8,10,12] as const
export const meadows=[{name:'서쪽 들판',x:-11,z:42.65},{name:'동쪽 들판',x:11,z:42.65}] as const
export const expansionCost=350
// Already tended eastern beds and rails predate the paid expansion.
export function eastOpen(s:Settlement){
 return s.eastFarm===true||!!s.meadow?.beds.some((bed,i)=>i>=12&&!!bed)||!!s.meadow?.rails.some(i=>i>=13)
}
export function expandFarm(s:Settlement){
 if(eastOpen(s)||!Number.isSafeInteger(s.miles)||s.miles<expansionCost)return false
 s.miles-=expansionCost
 s.eastFarm=true
 return true
}
export const nearMeadow=(x:number,z:number)=>meadows.some(m=>Math.abs(m.x-x)<7.3&&Math.abs(m.z-z)<6.9)
export const bedSites=meadows.flatMap(m=>Array.from({length:12},(_,i)=>({
 x:m.x+(i%4-1.5)*3.2,z:m.z+(Math.floor(i/4)-1)*4
})))
// Three north rails and four south rails. Leave a gate on the village side.
export const railSites=meadows.flatMap(m=>[
 ...[0,2,3].map(col=>({x:m.x+(col-1.5)*3.2,z:m.z-6,vertical:false})),
 ...[0,1,2,3].map(col=>({x:m.x+(col-1.5)*3.2,z:m.z+6,vertical:false})),
 ...[-1,1].flatMap(side=>[-1,0,1].map(row=>({x:m.x+side*6.4,z:m.z+row*4,vertical:true})))
])
export function validMeadow(v:Meadow|undefined):v is Meadow{
 return !!v&&Object.keys(v).length===2&&Array.isArray(v.beds)&&v.beds.length===bedSites.length&&
  v.beds.every(p=>p===null||!!p&&Object.keys(p).length===3&&p.dug===true&&
   [-1,0,1,2,3].includes(p.crop)&&(p.watered===-1||p.crop>=0&&Number.isSafeInteger(p.watered)&&p.watered>=0))&&
  Array.isArray(v.rails)&&new Set(v.rails).size===v.rails.length&&v.rails.every(i=>Number.isInteger(i)&&!!railSites[i])
}
const open=(s:Settlement)=>s.meadow??={beds:bedSites.map(()=>null),rails:[]}
function crosses(i:number,x:number,z:number){
 const r=railSites[i]!
 return Math.abs(x-r.x)<(r.vertical?.41:1.86)&&Math.abs(z-r.z)<(r.vertical?2.26:.41)
}
export const railBlocks=(v:Meadow|undefined,x:number,z:number)=>!!v?.rails.some(i=>crosses(i,x,z))
export function turnRail(s:Settlement,i:number,people:readonly Point[]){
 if(!Number.isInteger(i)||!railSites[i]||i>=13&&!eastOpen(s))return false
 const rails=s.meadow?.rails,j=rails?.indexOf(i)??-1
 if(rails&&j>=0)rails.splice(j,1)
 else{
  if(people.some(p=>crosses(i,p.x,p.z)))return false
  open(s).rails.push(i)
 }
 if(i>=13)s.eastFarm=true
 return true
}
export function buySeeds(s:Settlement,crop:number){
 const price=seedPrices[crop]
 if(!Number.isInteger(crop)||!price||s.miles<price||s.seeds?.[crop]===Number.MAX_SAFE_INTEGER)return false
 s.miles-=price
 s.seeds??=[0,0,0]
 s.seeds[crop]=(s.seeds[crop]??0)+1
 return true
}
export function tend(s:Settlement,type:Task,i:number,crop:number,now:number){
 if(!Number.isInteger(i)||!bedSites[i]||i>=12&&!eastOpen(s))return false
 const p=s.meadow?.beds[i]
 if(type==='restore'){
  if(!p||p.crop!==-1)return false
  if(i>=12)s.eastFarm=true
  s.meadow!.beds[i]=null
  return true
 }
 if(type==='plant'&&!s.seeds?.[crop])return false
 if(!p&&type!=='dig')return false
 // Use the same growth clock and reward rules without extending the shared array.
 const draft={...s,plots:[p?{...p}:{crop:-1,watered:-1,dug:false}]}
 if(!perform(draft,{type,i:0,crop},now))return false
 if(i>=12)s.eastFarm=true
 if(type==='plant')s.seeds![crop]!--
 s.miles=draft.miles
 s.harvested=draft.harvested
 open(s).beds[i]={...draft.plots[0]!,dug:true}
 return true
}
