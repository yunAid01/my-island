import type {Settlement} from '../land/settlement.ts'
import {savedIn,worldIn} from '../homestead/isle-frame.ts'
import {onFarm} from './fields.ts'
import {freeGrid} from './free-farm-save.js'
import {canTill,freeSpot} from './free-farm.ts'

/**
 * Beds somebody tilled where the farm now stands move to the nearest free lawn,
 * crop and all. Safe to run on every load: nothing is left there afterwards.
 */
export function moveOffFarm(s:Settlement){
 let moved=0
 for(const p of s.freePlots??[]){
  const at=worldIn('home',p)
  if(p.region!=='home'||p.seed!==0||!onFarm(at.x,at.z,1.2))continue
  // The bed itself must not count against the limit while its new place is sought.
  const rest={...s,freePlots:s.freePlots!.filter(q=>q!==p)},from=freeSpot(at.x,at.z)
  let best:{x:number,z:number}|undefined,least=Infinity
  for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){
   const x=from.x+i*freeGrid,z=from.z+j*freeGrid,d=Math.hypot(x-at.x,z-at.z),to=d<least&&!onFarm(x,z,1.2)?savedIn('home',{x,z}):undefined
   if(to&&canTill(rest,'home',0,to)){best=to;least=d}
  }
  if(best){p.x=best.x;p.z=best.z;moved++}
 }
 return moved
}
