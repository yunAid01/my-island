import {perform,type Action,type Settlement} from '../land/settlement.ts'
import {bedsPerField,plotCenters} from './fields.ts'
import {bedSites} from './meadow.ts'

// The farm as the player sees it: one run of beds with one way of working them,
// whichever part of the save each of them lives in.
export type Soil={crop:number,watered:number,dug:boolean}
export const meadowFrom=plotCenters.length
export const farmCenters=[...plotCenters,...bedSites.map(({x,z})=>[x,z] as const)]
const lawn:Soil={crop:-1,watered:-1,dug:false}
/** The soil of every bed. */
export function farmSoil(s:Settlement,plots:readonly Soil[]=s.plots):(Soil|undefined)[]{
 return [...plots,...bedSites.map((_,i)=>s.meadow?.beds[i]??lawn)]
}
export const isShared=(slot:number)=>slot<bedsPerField
/** Slots of one half of the farm, the way they lie on the ground. */
export const farmHalf=(east:boolean)=>farmCenters.flatMap((_,i)=>(isShared(i)||i>=meadowFrom+12)===east?[i]:[])
 .sort((a,b)=>farmCenters[a]![1]-farmCenters[b]![1]||farmCenters[a]![0]-farmCenters[b]![0])
export function nearestBed(x:number,z:number,within=2.55){
 let slot=-1,least=within
 farmCenters.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-z);if(d<least){least=d;slot=i}})
 return slot
}
/** The first village beds follow the same seed rule as the rest; only the front row in the east gives seeds away. */
export function workPlot(s:Settlement,a:Action,now:number){
 const paid=a.type==='plant'&&!isShared(a.i),crop=a.crop??0
 if(paid&&!s.seeds?.[crop]||!perform(s,a,now))return false
 if(paid)s.seeds![crop]!--
 return true
}
