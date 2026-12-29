import {groves,homeHeight} from './home.ts'
import {capeTrees} from './homestead/cape-trees.ts'
import {span,rise} from './harbor.ts'
import {grovePlanting,groveScale} from './tree-footprint.ts'
import {chopTree} from './island-trees.ts'
import {treeHour} from './orchard.ts'
import type {Settlement} from './settlement.ts'

export const homeWoodlandSites=[
 ...groves.map(([x,z],i)=>({id:'grove:'+i,x:x*span,z:z*span,kind:grovePlanting[i]!})),
 ...capeTrees.map((p,i)=>({...p,id:'cape:'+i}))
].map((p,index)=>({...p,index,y:homeHeight(p.x/span,p.z/span)*rise,width:groveScale(p.x/span,p.z/span)}))
export function woodlandCuts(raw:unknown,now:number){
 return homeWoodlandSites.map((_,i)=>{
  const t=Array.isArray(raw)?raw[i]:0
  return Number.isSafeInteger(t)&&t>now&&t<=now+treeHour?t:0
 })
}
export function nearestWoodland(cuts:readonly number[],now:number,x:number,z:number,range=3.55){
 return homeWoodlandSites.filter(p=>(cuts[p.index]??0)<=now&&Math.hypot(p.x-x,p.z-z)<=range)
  .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
}
export function fellWoodland(home:Pick<Settlement,'axe'|'wood'|'miles'|'forage'>,cuts:number[],i:number,now:number){
 return cuts.length===homeWoodlandSites.length&&chopTree(home,cuts,i,now)
}
