import {fieldName} from '../../world/talk/community.ts'
import {wildMonster} from '../../world/monsters/roster.ts'
import {ids,names} from '../../world/land/terrain.ts'

// One representative of each form. Slot 3 may be replaced by a rare animal.
import {bookSlots,monsterNumber} from '../../world/monsters/monster-book.ts'
export const islandPages=ids.slice(1).map((id,i)=>({
 id,title:names[i+1]!,
 data:bookSlots.map(slot=>{
  const rank=wildMonster(id,slot)
  return {key:monsterNumber(id,slot),name:fieldName(id,slot,rank),rank}
 })
}))
