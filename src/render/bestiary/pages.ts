import {fieldName} from '../../world/community.ts'
import {fieldMonster} from '../../world/field-monsters.ts'
import {ids,names} from '../../world/terrain.ts'

// One representative of each form. Slot 3 may be replaced by a rare animal.
const slots=[0,1,4,2,5,6,7,8]
export const islandPages=ids.slice(1).map((id,i)=>({
 id,title:names[i+1]!,
 data:slots.map(slot=>{
  const rank=fieldMonster(id,slot)
  return {name:fieldName(id,slot,rank),rank}
 })
}))
