import {fieldName} from '../../world/community.ts'
import {fieldMonster} from '../../world/field-monsters.ts'
import {ids,names} from '../../world/terrain.ts'

// One representative of each form. Slot 3 may be replaced by a rare animal.
import {bookSlots,monsterNumber} from '../../world/monster-book.ts'
export const islandPages=ids.slice(1).map((id,i)=>({
 id,title:names[i+1]!,
 data:bookSlots.map(slot=>{
  const rank=fieldMonster(id,slot)
  return {key:monsterNumber(id,slot),name:fieldName(id,slot,rank),rank}
 })
}))
