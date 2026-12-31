import type {Group} from 'three'
import type {Region} from '../../world/land/terrain.ts'
import type {SharedHunt} from './hunt-sync.ts'
import type {wildHealth} from '../wildlife/wild-health.ts'
import {braceMonster} from './monster.ts'
import {impact} from '../combat/impact.ts'
export function huntOverlay(hunt:SharedHunt){
 // Whoever was seen alive here goes down before our eyes, also when a friend struck the last blow.
 const alive=new WeakSet<Group>()
 return (region:Region,seed:number,slot:number,model:Group,health:ReturnType<typeof wildHealth>)=>{
  const row=hunt.entry(region,seed,slot,health.maxHp)
  // No local default-health monsters before the first authoritative roster.
  // A stale known encounter remains last-known, with its health meter hidden.
  if(!row){model.visible=false;return false}
  // A friend beside it knows of their blow before the server's next answer.
  const hp=row.hp&&Math.min(row.hp,impact.left?.(slot,row.generation)??row.hp)
  if(hp<health.hp&&health.life===row.generation&&!impact.reeling?.(model))braceMonster(model)
  health.life=row.generation;health.sync(hp)
  const fresh=!hp&&alive.has(model);if(hp)alive.add(model);else alive.delete(model)
  model.visible=hp>0||!!impact.fall?.(model,fresh)
  return hunt.fresh()
 }
}
