import type {Settlement} from '../land/settlement.ts'
import {savedIn,worldIn} from '../homestead/isle-frame.ts'
import {blocksDecor} from '../plaza/village-decor.ts'
import {onFarm} from './fields.ts'
import {freeGrid} from './free-farm-save.js'
import {canTill,freeSpot} from './free-farm.ts'

const reach=[0,-1.15,1.15,-.575,.575] as const // the points tilling itself feels for
/**
 * Beds somebody tilled where the farm now stands move to the nearest free lawn,
 * crop and all, clear of the ornaments there. The first version of this move
 * looked at the ground alone, so a bed it left under an ornament moves on too.
 * Tilling and decorating never let the two meet, so no other bed is touched.
 * Safe to run on every load: nothing is left to move afterwards.
 */
export function moveOffFarm(s:Settlement){
 let moved=0
 const ornament=(x:number,z:number)=>blocksDecor(s.decor,x,z)
 for(const p of s.freePlots??[]){
  if(p.region!=='home'||p.seed!==0)continue
  const at=worldIn('home',p)
  if(!onFarm(at.x,at.z,1.2)&&!reach.some(a=>reach.some(b=>ornament(at.x+a,at.z+b))))continue
  // The bed itself must not count against the limit while its new place is sought.
  const rest={...s,freePlots:s.freePlots!.filter(q=>q!==p)},from=freeSpot(at.x,at.z)
  let best:{x:number,z:number}|undefined,least=Infinity
  for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){
   const x=from.x+i*freeGrid,z=from.z+j*freeGrid,d=Math.hypot(x-at.x,z-at.z),to=d<least&&!onFarm(x,z,1.2)?savedIn('home',{x,z}):undefined
   if(to&&canTill(rest,'home',0,to,ornament)){best=to;least=d}
  }
  if(best){p.x=best.x;p.z=best.z;moved++}
 }
 return moved
}
