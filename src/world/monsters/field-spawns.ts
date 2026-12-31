import type {Region} from '../land/terrain.ts'
import {fieldMonster,fieldFooting} from './field-monsters.ts'
import {ground} from '../travel/journey.ts'
import {harbor} from '../harbor/harbor.ts'
import {settle} from '../talk/community.ts'
import {isleHomes} from '../residents/roster/isle-homes.ts'
import {islandTrees} from '../land/island-trees.ts'
import {retreatReserved,retreatSites} from '../travel/retreat-sites.ts'
import {skylineReserved,skylineSite} from '../sky/skyline.ts'
import {forgeReserved,forgeSite} from '../forge/forge-site.ts'

type Wild=ReturnType<typeof settle>['wild'][number]
export type FieldSpawn=Wild&{patrol:number}
const cache=new Map<string,FieldSpawn[]>()
export function fieldSpawns(id:Region,seed:number):readonly FieldSpawn[]{
 if(id==='home')return []
 const key=id+'/'+seed,hit=cache.get(key)
 if(hit)return hit
 const {wild}=settle(id,seed),residents=isleHomes(id,seed),trees=islandTrees(id,seed),port=harbor(id,seed)
 const retreat=retreatSites(id,seed),monument=skylineSite(id,seed),forge=forgeSite(id,seed)
 const floor=(x:number,z:number)=>ground(id,seed,x,z)
 const result:FieldSpawn[]=[]
 for(const [slot,p] of wild.entries()){
  const rank=fieldMonster(id,slot)
  if(!rank.radius||p.rare){result.push({...p,patrol:1});continue}
  // Combat anchors are separate from settlement anchors. Never reseed the forest,
  // villas, forge, roads or tree-cut IDs to make room for a larger creature.
  const clear=(x:number,z:number)=>Math.hypot(x-port.x,z-port.start)>12+rank.radius&&
   !residents.some(q=>Math.hypot(x-q.x,z-q.z)<6+rank.radius)&&
   !trees.some(q=>Math.hypot(x-q.x,z-q.z)<6.5+rank.radius)&&
   !retreatReserved(retreat,x,z)&&!skylineReserved(monument,x,z,rank.radius)&&!forgeReserved(forge,x,z,rank.radius)&&
   !wild.some((q,i)=>i!==slot&&Math.hypot(x-q.x,z-q.z)<3.5+rank.radius)&&
   !result.some(q=>Math.hypot(x-q.x,z-q.z)<3.5+rank.radius)
  let spawn:FieldSpawn|undefined
  // Try a roomy walking patch, then a smaller patrol on rocky islands.
  for(const patrol of [.6,.25,0]){
   for(let i=0;i<420;i++){
    const r=1.8*Math.sqrt(i),angle=i*2.39996+slot
    const x=p.x+r*Math.cos(angle),z=p.z+r*Math.sin(angle)
    if(!clear(x,z)||fieldFooting(floor,x,z,rank.radius+patrol*1.8)===null)continue
    spawn={...p,x,z,patrol};break
   }
   if(spawn)break
  }
  // The original valid anchor remains a deterministic fallback. Prefer a
  // stationary creature rather than move a player's saved world decoration.
  result.push(spawn??{...p,patrol:0})
 }
 cache.set(key,result)
 return result
}
