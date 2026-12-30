import {solidCircle} from './park-contact.ts'
import {perform,regrowth,type Settlement} from '../land/settlement.ts'

type Point={x:number,z:number}
const species={fir:'전나무',pine:'소나무',maple:'단풍나무',willow:'버드나무',birch:'자작나무'}
type Species=keyof typeof species
function tree(x:number,z:number,yaw:number,kind:Species,size:number){
 return {x,z,yaw,kind,size,name:species[kind]}
}
// Yaw points inland. The axe contacts the trunk 2.04 units in front of the actor.
export const parkTrees=[-1,1].flatMap(s=>[
 tree(3.08*s,-15.81,0,s<0?'willow':'maple',s<0?.401:.35),
 tree(8.65*s,-15.81,0,s<0?'birch':'pine',s<0?.386:.354),
 tree(17.12*s,-15.86,0,s<0?'pine':'fir',s<0?.35:1.34),
 tree(19.86*s,13.03,-s*Math.PI/2,s<0?'maple':'willow',s<0?.377:.42),
 tree(16.32*s,15.78,Math.PI,s<0?'birch':'maple',s<0?.367:.348),
 tree(9.46*s,15.78,Math.PI,s<0?'fir':'birch',s<0?1.075:.335)
]).concat([-1,1].flatMap(s=>[
 tree(47*s,8.2,Math.PI,s<0?'willow':'maple',s<0?.384:.376),
 tree(59*s,-22,-s*Math.PI/2,s<0?'birch':'pine',.36),
 tree(46*s,-27,Math.PI,s<0?'fir':'willow',s<0?1.4:.414),
 tree(49*s,-60,0,s<0?'pine':'maple',.421),
 tree(27*s,-49,0,s<0?'maple':'fir',s<0?.357:1.39),
 tree(12*s,-59,Math.PI,s<0?'birch':'willow',.384)
]))
// Measured from the existing authored model's lowest .5 local units: roots
// of pine/maple/willow, birch's slender trunk and fir's low skirt. Scale the
// disk with the actual rendered tree, not one fixed square for every species.
export const parkTreeBaseRadius={pine:.82,maple:.91,willow:.91,birch:.49,fir:1.08} as const
export function parkTreeBlocked(x:number,z:number){return parkTrees.some(t=>solidCircle(x,z,t.x,t.z,parkTreeBaseRadius[t.kind]*t.size))}
export function treeGoal(i:number){
 const tree=parkTrees[i]!
 return {x:tree.x+2.04*Math.sin(tree.yaw),z:tree.z+2.04*Math.cos(tree.yaw)}
}
export function nearTree(p:Point){
 return parkTrees.findIndex(a=>Math.hypot(a.x-p.x,a.z-p.z)<=2.76)
}
export function readParkCuts(raw:string|null,now:number){
 let saved:unknown
 try{saved=JSON.parse(raw??'null')}catch{/* first visit */}
 return parkTrees.map((_,i)=>{
  const until=Array.isArray(saved)?saved[i]:0
  return Number.isSafeInteger(until)&&until>now&&until<=now+regrowth?Number(until):0
 })
}
export function chopParkTree(home:Settlement,cut:number[],i:number,now:number){
 if(!parkTrees[i]||cut.length!==parkTrees.length)return false
 const lot={...home,cut}
 if(!perform(lot,{type:'chop',i},now))return false
 home.wood=lot.wood;home.miles=lot.miles
 return true
}
