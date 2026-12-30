import type {Region} from './terrain.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {hillPierSolid} from '../homestead/hill-park.ts'
import {roadDeck} from '../homestead/roads.ts'
import {harbor,onPier} from '../harbor/harbor.ts'
import {spanFor} from './scale.ts'
import {meadowPool} from '../homestead/meadows.ts'
import {smooth} from '../smooth.ts'
import {onTower} from '../homestead/lighthouse.ts'
import {lighthouseSolid} from '../harbor-town/lighthouse.ts'

const rays=Array.from({length:12},(_,i)=>[Math.sin(i*Math.PI/6),Math.cos(i*Math.PI/6)] as const)
// Probe the seabed, not the walkable floor. Docks and bridges cover water.
// Multiple distances let the wash build on approach, even above a steep cliff.
export function shoreLevel(id:Region,seed:number,x:number,z:number){
 if(id==='sky'||id==='moon'||id==='deep')return 0
 if(id==='home'&&(onTower(x,z)||lighthouseSolid(x,z)))return .78
 const span=spanFor(id)
 const sea=(u:number,v:number)=>{
  const a=u/span,b=v/span
  if(id==='home'&&meadowPool(u,v)>-.5)return 0
  if(id==='amazon'&&Math.hypot(a,b)<9||id==='desert'&&Math.hypot(a*.78,b-1)<3)return 0
  return smooth(-.68,-.88,expeditionHeight(id,a,b,seed))
 }
 let level=sea(x,z)
 for(const radius of [3,6,9,12,15,18]){
  const gain=smooth(20,3,radius)
  if(level>=gain)break
  for(const [dx,dz] of rays){
   level=Math.max(level,gain*sea(x+dx*radius,z+dz*radius))
   if(level>=gain)break
  }
 }
 return level
}

export type ShoreKind='sand'|'rocks'|'pilings'
export function shoreKind(id:Region,seed:number,x:number,z:number):ShoreKind{
 if(id==='home'){
  if(onTower(x,z,3)||lighthouseSolid(x,z))return 'rocks'
  if(hillPierSolid(x,z)||roadDeck(x,z)!==undefined)return 'pilings'
 }
 if(onPier(harbor(id,seed),x,z))return 'pilings'
 return id==='lava'||id==='ice'?'rocks':'sand'
}
