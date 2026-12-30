import {basins,depthAt} from '../../land/basins.ts'
import type {Region} from '../../land/terrain.ts'
import {pond} from '../../waterpark/waters.ts'

type FishingStep={action:'walk',x:number,z:number}|{action:'press'}|{action:'unsupported'}

// Stand outside the shoreline with the rod, inside the fry's orbit with a
// net. Leave room on either side for the walking rig's second-player detour.
export function castShortcut(tool:'rod'|'net',id:Region,x:number,z:number):FishingStep{
 const shallow=depthAt(id,x,z)?.shallow
 if(tool==='rod'){
  if(!shallow)return {action:'press'}
  const pool=pond(id)!
  return {action:'walk',x:pool.x,z:pool.z+pool.r+.73}
 }
 if(shallow)return {action:'press'}
 const pool=basins.find(b=>b.id===id&&b.shallow)
 return pool?{action:'walk',x:pool.x,z:pool.z+pool.r*.42}:{action:'unsupported'}
}
