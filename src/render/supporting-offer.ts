import {supportingRoster,supportingLines} from '../world/supporting-residents.ts'
import {residentName} from '../world/community.ts'
import type {Region} from '../world/terrain.ts'
import {supportLocal} from './supporting-community.ts'
import type {travelDialogue} from './travel-dialogue.ts'
import type {Local} from './community.ts'
type Point={x:number,z:number}
export function supportingOffer(id:Region,seed:number,p:Point,local:Local|undefined,heard:()=>readonly string[],chat:ReturnType<typeof travelDialogue>,reset:()=>void,valid:()=>boolean){
 const target=supportLocal
 if(id==='home'||!target||target.island!==id||target.seed!==seed)return
 const d=Math.hypot(target.x-p.x,target.z-p.z)
 if(d>3.15||local&&Math.hypot(local.x-p.x,local.z-p.z)<d)return
 return {label:target.name+' · '+target.role+' 이야기 듣기',run:()=>{
  if(!valid()||Math.hypot(target.x-p.x,target.z-p.z)>3.15||supportLocal?.slot!==target.slot||supportLocal.island!==id||supportLocal.seed!==seed)return
  const names=[0,1,2,3].map(i=>residentName(id,i)!).concat(supportingRoster(id).map(r=>r.name)),who=target.slot+4
  const lines=supportingLines(id,target.slot,heard()).map(text=>({who,text}))
  chat.start({names,members:[who],lines,reset,last:'또 만나요!',leave:'그만 듣기'})
 }}
}
