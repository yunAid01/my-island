import type {Region} from '../land/terrain.ts'
import {fieldName,settle} from '../talk/community.ts'
import {ground,walkingGround} from '../travel/journey.ts'
import {fieldFooting} from './field-monsters.ts'
import {fieldSpawns} from './field-spawns.ts'
import {roamingSpot,sinceMove,type RoamingSpot} from './roaming.js'
import {slotCount,wildMonster,type Wild} from './roster.ts'

export type WildSlot={name:string,x:number,z:number,rare:boolean,rank:Wild|null,at:(life:number,seconds:number)=>RoamingSpot,shift:(seconds:number)=>{past:number,left:number}}
const never={past:Infinity,left:Infinity}
/** Every wild creature of an island. On the shared map (seed 0) they keep changing places; older private maps keep their first anchors. */
export function wildField(id:Region,seed:number):WildSlot[]{
 if(id==='home')return []
 if(seed!==0)return fieldSpawns(id,seed).map((p,slot)=>({...p,rank:p.rare?null:wildMonster(id,slot),at:()=>p,shift:()=>never}))
 return Array.from({length:slotCount},(_,slot)=>{
  const rank=wildMonster(id,slot),at=(life:number,seconds:number)=>roamingSpot(id,slot,life,seconds)!,{x,z}=at(0,0)
  return {name:slot<14?settle(id,seed).wild[slot]?.name??fieldName(id,slot,rank):rank.name!,x,z,rare:false,rank,at,shift:(seconds:number)=>sinceMove(slot,seconds)}
 })
}
/** Where a creature walking its round is now, and how high the ground is there. */
export function strolling(id:Region,seed:number,rank:Wild|null,spot:RoamingSpot,angle:number){
 const floor=(x:number,z:number)=>seed===0?walkingGround(id,seed,x,z):ground(id,seed,x,z)
 const x=spot.x+1.74*spot.patrol*Math.cos(angle),z=spot.z+1.41*spot.patrol*Math.sin(angle),y=fieldFooting(floor,x,z,rank?.radius??0)
 return y===null?{x:spot.x,z:spot.z,y:floor(spot.x,spot.z)??0}:{x,z,y}
}
