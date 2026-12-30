import {supportingRoster,supportingLines} from '../../world/talk/supporting-residents.ts'
import type {Region} from '../../world/land/terrain.ts'
import {supportLocal} from './supporting-community.ts'
import type {travelDialogue} from '../travel/travel-dialogue.ts'
import type {Local} from '../talk/community.ts'
type Point={x:number,z:number}
export function supportingOffer(id:Region,seed:number,p:Point,local:Local|undefined,heard:()=>readonly string[],chat:ReturnType<typeof travelDialogue>,reset:()=>void,valid:()=>boolean,t=0){
 const target=supportLocal
 if(id==='home'||!target||target.island!==id||target.seed!==seed)return
 const d=Math.hypot(target.x-p.x,target.z-p.z)
 if(d>3.15||local&&Math.hypot(local.x-p.x,local.z-p.z)<d)return
 // Two friends in the middle of a chat come first; it is gone when they part.
 const now=target.greet(chat,t,reset)
 if(now.overheard)return now
 return {label:target.name+' · '+supportingRoster(id)[target.slot]!.role+' 이야기 듣기',run:()=>{
  if(!valid()||supportLocal?.slot!==target.slot||supportLocal.island!==id||supportLocal.seed!==seed||!supportLocal.model.visible||Math.hypot(supportLocal.x-p.x,supportLocal.z-p.z)>3.15)return
  const names=Array<string>(10).fill('').concat(supportingRoster(id).map(r=>r.name)),who=target.slot+10
  const lines=supportingLines(id,target.slot,heard()).map(text=>({who,text}))
  const casual=target.greet(chat,t,reset)
  chat.start({names,members:[who],lines,reset,last:'또 만나요!',leave:'그만 듣기',actions:[{text:casual.label,run:()=>{if(valid()&&supportLocal?.slot===target.slot&&supportLocal.model.visible&&Math.hypot(supportLocal.x-p.x,supportLocal.z-p.z)<3.15)supportLocal.greet(chat,t,reset).run()}}]})
 }}
}
