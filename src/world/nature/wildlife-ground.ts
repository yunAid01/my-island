import {drySoil} from '../plaza/placement.ts'
import {homeReserved} from './forage.ts'
import {excursionPass} from '../residents/life/resident-ground.ts'
import {wideBlocked} from '../homestead/reserved.ts'
import {railNear} from '../island-rail/line.ts'
import {inTunnel} from '../island-rail/grade.ts'
import {railScale} from '../island-rail/size.ts'
import {walkingGround} from '../travel/journey.ts'
import {isleHomes} from '../residents/roster/isle-homes.ts'
import {forgeSite,forgeReserved} from '../forge/forge-site.ts'
import {skylineSite,skylineReserved} from '../sky/skyline.ts'
import {retreatSites,retreatReserved} from '../travel/retreat-sites.ts'
import {islandTrees} from '../land/island-trees.ts'
import {treeRadius} from '../land/tree-footprint.ts'
import type {Region} from '../land/terrain.ts'

// Prepare static footprints once for all the ambient animals on an island.
// Keep the larger swept wing span clear as well as the centre of the model.
export function wildlifeGround(id:Region,seed:number){
 const village=id==='home'?null:isleHomes(id,seed)
 const forge=id==='home'?null:forgeSite(id,seed)
 const monument=id==='home'?null:skylineSite(id,seed)
 const retreat=id==='home'?null:retreatSites(id,seed)
 const trees=id==='home'?[]:islandTrees(id,seed)
 return (radius:number,flying=false)=>(x:number,z:number)=>{
  const y=walkingGround(id,seed,x,z)
  if(y===null||!drySoil(id,seed,x,z,flying?.4:radius)||id==='home'&&(!excursionPass(x,z)||homeReserved(x,z)))return null
  if(id==='home'&&!inTunnel(z)&&(railNear(x,z)?.d??99)<1.8*railScale+radius)return null
  for(const dx of [-radius,0,radius])for(const dz of [-radius,0,radius]){
   const u=x+dx,v=z+dz
   if(id==='home'&&(flying?wideBlocked(u,v)||!excursionPass(u,v):homeReserved(u,v)))return null
   if(village?.some(h=>Math.abs(h.x-u)<2.18&&Math.abs(h.z-1.45-v)<1.86))return null
   if(forge&&forgeReserved(forge,u,v)||monument&&skylineReserved(monument,u,v,.3)||retreat&&retreatReserved(retreat,u,v))return null
   if(trees.some(t=>Math.hypot(t.x-u,t.z-v)<treeRadius(t.kind,t.width)))return null
  }
  return y
 }
}
