import type {Region} from '../land/terrain.ts'
import type {Settlement} from '../land/settlement.ts'
import {firstSlots,newcomerIndex,slotCount,wildMonster} from './roster.ts'

// Permanent save IDs. Keep these offsets stable if the itinerary or UI changes.
const base={lava:0,sky:8,ice:16,amazon:24,deep:32,desert:40,squirrel:48,moon:56} as const
// The four kinds that came later are numbered after all of the first sixty-four.
const firstKinds=64,laterKinds=4
export const bookSlots=[0,1,4,2,5,6,7,8,14,15,16,17] as const
export const bookSize=96
export function monsterNumber(id:Region,slot:number){
 if(id==='home'||!Object.hasOwn(base,id)||!Number.isInteger(slot)||slot<0||slot>=slotCount)return -1
 if(slot>=firstSlots)return firstKinds+base[id]/8*laterKinds+newcomerIndex(slot)!
 const rank=wildMonster(id,slot)
 const index=rank.species?slot-1:rank.tier==='heavy'?2:rank.tier==='chief'?3:rank.variant
 return base[id]+index
}

export function unlocked(home:Settlement,role:number):readonly number[]{
 return home.defeated?.[role]??[]
}

export function defeat(home:Settlement,role:number,id:Region,slot:number){
 const key=monsterNumber(id,slot)
 if(key<0||(role!==0&&role!==1)||unlocked(home,role).includes(key))return false
 home.defeated??=[[],[]]
 home.defeated[role].push(key)
 return true
}
