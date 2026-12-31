import {perform,type Action,type Settlement} from '../land/settlement.ts'
import {bedsPerField,plotCenters} from './fields.ts'
import {bedSites,eastOpen} from './meadow.ts'

// The farm as the player sees it: one run of beds with one way of working them,
// whichever part of the save each of them lives in.
export type Soil={crop:number,watered:number,dug:boolean}
export const meadowFrom=plotCenters.length
export const farmCenters=[...plotCenters,...bedSites.map(({x,z})=>[x,z] as const)]
const lawn:Soil={crop:-1,watered:-1,dug:false}
/** The soil of every bed; missing where the land has not been bought yet. */
export function farmSoil(s:Pick<Settlement,'meadow'|'eastFarm'>&Settlement,plots:readonly Soil[]=s.plots):(Soil|undefined)[]{
 const east=eastOpen(s)
 return [...plots,...bedSites.map((_,i)=>i<12||east?s.meadow?.beds[i]??lawn:undefined)]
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
/** The first village beds follow the same seed rule as the rest; only the shared row gives seeds away. */
export function workPlot(s:Settlement,a:Action,now:number){
 const paid=a.type==='plant'&&!isShared(a.i),crop=a.crop??0
 if(paid&&!s.seeds?.[crop]||!perform(s,a,now))return false
 if(paid)s.seeds![crop]!--
 return true
}
