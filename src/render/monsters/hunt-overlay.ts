import type {Group} from 'three'
import type {Region} from '../../world/land/terrain.ts'
import type {SharedHunt} from './hunt-sync.ts'
import type {wildHealth} from '../wildlife/wild-health.ts'
import {braceMonster} from './monster.ts'
import {impact} from '../combat/impact.ts'
export function huntOverlay(hunt:SharedHunt){
 return (region:Region,seed:number,slot:number,model:Group,health:ReturnType<typeof wildHealth>)=>{
  const row=hunt.entry(region,seed,slot,health.maxHp)
  // No local default-health monsters before the first authoritative roster.
  // A stale known encounter remains last-known, with its health meter hidden.
  if(!row){model.visible=false;return false}
  if(row.hp<health.hp&&!impact.reeling?.(model))braceMonster(model)
  health.life=row.generation;health.sync(row.hp);model.visible=row.hp>0||!!impact.fall?.(model)
  return hunt.fresh()
 }
}
