import { defeat } from '../../world/monsters/monster-book.ts'
import * as T from 'three'
import type { Profile } from '../online/profile.ts'
import { type Region } from '../../world/land/terrain.ts'
import type { workshop } from '../workshop/workshop.ts'
export function recordDefeat(shop:ReturnType<typeof workshop>,profile:Profile|null,active:()=>number){
 function record(id:Region,slot:number){
  if(profile?.locked()||!defeat(shop.state(),active(),id,slot))return false
  shop.save()
  return true
 }
 const hidden=new Map<T.Group,number>()
 return {record,hidden}
}
