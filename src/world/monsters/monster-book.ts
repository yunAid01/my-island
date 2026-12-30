import type {Region} from '../land/terrain.ts'
import type {Settlement} from '../land/settlement.ts'
import {fieldMonster} from './field-monsters.ts'

// Permanent save IDs. Keep these offsets stable if the itinerary or UI changes.
const base={lava:0,sky:8,ice:16,amazon:24,deep:32,desert:40,squirrel:48,moon:56} as const
export const bookSlots=[0,1,4,2,5,6,7,8] as const
export function monsterNumber(id:Region,slot:number){
 if(id==='home'||!Object.hasOwn(base,id)||!Number.isInteger(slot)||slot<0||slot>=14)return -1
 const rank=fieldMonster(id,slot)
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
