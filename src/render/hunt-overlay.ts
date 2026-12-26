import type {Group} from 'three'
import type {Region} from '../world/terrain.ts'
import type {SharedHunt} from './hunt-sync.ts'
import type {wildHealth} from './wild-health.ts'
import {braceMonster} from './monster.ts'
export function huntOverlay(hunt:SharedHunt){
 return (region:Region,seed:number,slot:number,model:Group,health:ReturnType<typeof wildHealth>)=>{
  const row=hunt.entry(region,seed,slot,health.maxHp)
  if(row){if(row.hp<health.hp)braceMonster(model);health.sync(row.hp);model.visible=row.hp>0}
  return !!row&&hunt.fresh()
 }
}
