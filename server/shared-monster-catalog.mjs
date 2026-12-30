import {ids} from '../src/world/land/terrain.ts'
import {fieldSpawns} from '../src/world/monsters/field-spawns.ts'
import {fieldMonster,fieldFooting} from '../src/world/monsters/field-monsters.ts'
import {ground} from '../src/world/travel/journey.ts'
import {settle} from '../src/world/talk/community.ts'

// Exact field spawn indices and patrol geometry as the in-game scene.
// Route v2 is canonical seed 0. Reject legacy route coordinates rather
// than permitting a client to create arbitrary profitable instances.
const catalogs=new Map()
export function monsterCatalog(region,seed){
 if(seed!==0||region==='home'||!ids.includes(region))return []
 let result=catalogs.get(region)
 if(!result){
  const count=settle(region,seed).residents.length
  result=fieldSpawns(region,seed).flatMap((spawn,slot)=>spawn.rare?[]:[Object.freeze({
   ...spawn,...fieldMonster(region,slot),region,seed,slot,index:count+slot
  })])
  catalogs.set(region,Object.freeze(result))
 }
 return result
}
export function locatedMonster(region,seed,slot,now){
 const m=monsterCatalog(region,seed).find(v=>v.slot===slot)
 if(!m||!Number.isSafeInteger(now)||now<0)return null
 const a=now/1000*.55*m.tempo+m.index*2.4
 const x=m.x+1.74*m.patrol*Math.cos(a),z=m.z+1.41*m.patrol*Math.sin(a)
 return !Number.isFinite(fieldFooting((u,v)=>ground(region,seed,u,v),x,z,m.radius))
  ?{...m,x:m.x,z:m.z}:{...m,x,z}
}
