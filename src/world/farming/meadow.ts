import {perform,type Settlement} from '../land/settlement.ts'
import {eastAt,farmFields,mineAt} from './fields.ts'

type Soil={crop:number,watered:number,dug:boolean}
type Point={x:number,z:number}
export type Meadow={beds:(Soil|null)[],rails:number[]}
export type Task='dig'|'restore'|'plant'|'water'|'harvest'
export const seedPrices=[5,8,10,12] as const
/** What the eastern beds cost until the whole farm was opened to everybody on 2026-12-31. */
export const eastPaid=350
/** Gives that price back, once: the mark that says it was paid goes in the same save. */
export function refundEast(s:Settlement){
 const paid=s.eastFarm===true
 delete s.eastFarm
 if(paid)s.miles=Math.min(Number.MAX_SAFE_INTEGER,s.miles+eastPaid)
 return paid?eastPaid:0
}
// Beside the village beds in the west, behind the shared row in the east.
export const bedSites=[
 ...Array.from({length:12},(_,i)=>mineAt(2+i%3,Math.floor(i/3))),
 ...Array.from({length:12},(_,i)=>eastAt(i%4,1+Math.floor(i/4)))
].map(([x,z])=>({x,z}))
// Three north rails and four south rails. Leave a gate on the orchard's side.
export const railSites=farmFields.flatMap(({x,z,half})=>[
 ...[0,2,3].map(col=>({x:x+(col-1.5)*half/2,z:z-6,vertical:false,length:half/2})),
 ...[0,1,2,3].map(col=>({x:x+(col-1.5)*half/2,z:z+6,vertical:false,length:half/2})),
 ...[-1,1].flatMap(side=>[-1,0,1].map(row=>({x:x+side*half,z:z+row*4,vertical:true,length:4})))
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
 return Math.abs(x-r.x)<(r.vertical?.41:r.length/2+.26)&&Math.abs(z-r.z)<(r.vertical?2.26:.41)
}
/** Nobody stands where this fence would go. */
export const railClear=(i:number,people:readonly Point[])=>!people.some(p=>crosses(i,p.x,p.z))
export const railBlocks=(v:Meadow|undefined,x:number,z:number)=>!!v?.rails.some(i=>crosses(i,x,z))
export function turnRail(s:Settlement,i:number,people:readonly Point[]){
 if(!Number.isInteger(i)||!railSites[i])return false
 const rails=s.meadow?.rails,j=rails?.indexOf(i)??-1
 if(rails&&j>=0)rails.splice(j,1)
 else{
  if(!railClear(i,people))return false
  open(s).rails.push(i)
 }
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
/** A seed from the bag, or one paid for on the spot. */
export const haveSeed=(s:Settlement,crop:number)=>!!s.seeds?.[crop]||buySeeds(s,crop)
export function tend(s:Settlement,type:Task,i:number,crop:number,now:number){
 if(!Number.isInteger(i)||!bedSites[i])return false
 const p=s.meadow?.beds[i]
 if(type==='restore'){
  if(!p||p.crop!==-1)return false
  s.meadow!.beds[i]=null
  return true
 }
 if(type==='plant'&&!s.seeds?.[crop])return false
 if(!p&&type!=='dig')return false
 // Use the same growth clock and reward rules without extending the shared array.
 const draft={...s,plots:[p?{...p}:{crop:-1,watered:-1,dug:false}]}
 if(!perform(draft,{type,i:0,crop},now))return false
 if(type==='plant')s.seeds![crop]!--
 s.miles=draft.miles
 s.harvested=draft.harvested
 open(s).beds[i]={...draft.plots[0]!,dug:true}
 return true
}
