import {Vector3,type Group} from 'three'
import {canStrike,type Tool} from '../world/equipment.ts'
import type {Region} from '../world/terrain.ts'
import type {SharedHunt} from './hunt-sync.ts'
import type {Local} from './community.ts'
import {healthOf} from './wild-health.ts'
const contact=.53/2.1
export function huntContact(hunt:SharedHunt,notice:(s:string)=>void,onDefeat?:(id:Region,slot:number)=>void){
 let task:{id:Region,seed:number,actor:Group,npc:Local,tool:Tool,at:number}|undefined
 function schedule(id:Region,seed:number,actor:Group,npc:Local,tool:Tool,t:number){task={id,seed,actor,npc,tool,at:t+contact}}
 function tick(id:Region,seed:number,actor:Group,tool:Tool,t:number){
  const q=task;if(!q)return
  if(q.id!==id||q.seed!==seed||q.actor!==actor||q.tool!==tool){task=undefined;return}
  if(t<q.at)return
  task=undefined;if(t>q.at+.35)return
  const h=healthOf(q.npc.model),slot=q.npc.fieldSlot,p=actor.position,m=q.npc.model.getWorldPosition(new Vector3())
  if(!h||slot===undefined||!q.npc.model.visible||!canStrike(tool,Math.max(0,Math.hypot(m.x-p.x,m.z-p.z)-h.reach)))return
  if(!hunt.can(id,seed,slot,h.maxHp)){notice('공동 사냥 연결을 확인해 주세요.');return}
  void hunt.attack(id,seed,slot,h.maxHp,{x:p.x,z:p.z,yaw:actor.rotation.y},()=>onDefeat?.(id,slot))
 }
 return {schedule,tick,cancel:()=>{task=undefined},waiting:()=>!!task}
}
