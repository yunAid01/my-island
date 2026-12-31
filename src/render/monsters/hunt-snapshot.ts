import type {Settlement} from '../../world/land/settlement.ts'
import {slotCount} from '../../world/monsters/roster.ts'
import {ids,type Region} from '../../world/land/terrain.ts'
export type FieldHP={region:Region,slot:number,maxHp:number,hp:number,generation:number,deadUntil:number}
export type Reply={now:number,availableAt:number,revision:number,sequence:number,monsters:FieldHP[],pending:number[],profileRevision:number,home?:Settlement,changed?:boolean,replayed?:boolean,chain?:number}
const safe=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
export const key=(region:Region,slot:number)=>region+'/'+slot
/** The monsters of a server answer by `region/slot`; an answer that cannot be right is thrown away as a whole. */
export function readRoster(next:Reply){
 if(!safe(next.now)||!safe(next.availableAt)||!safe(next.revision)||!safe(next.sequence)||!safe(next.profileRevision)||
   !Array.isArray(next.monsters)||!next.monsters.length||next.monsters.length>8*slotCount||!Array.isArray(next.pending)||next.pending.length!==4||!next.pending.every(safe))throw Error('Invalid hunt snapshot')
 const incoming=new Map<string,FieldHP>()
 for(const m of next.monsters){
  const id=key(m.region,m.slot)
  if(m.region==='home'||!ids.includes(m.region)||!safe(m.slot)||m.slot>=slotCount||!safe(m.maxHp)||m.maxHp<3||m.maxHp>60||
    !safe(m.hp)||m.hp>m.maxHp||!safe(m.generation)||!safe(m.deadUntil)||(m.hp===0)!==(m.deadUntil>0)||incoming.has(id))throw Error('Invalid field monster')
  incoming.set(id,m)
 }
 return incoming
}
