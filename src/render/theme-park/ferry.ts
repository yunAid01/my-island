import * as T from 'three'
import {stride} from '../../world/footpath.ts'
import type {gardenRoute} from '../../world/park-garden-district.ts'
import {crossingSeconds,quayHeight,seaTime} from '../park-train.ts'
import type {parkPanel} from '../park-panel.ts'
import type {friend} from '../friends.ts'
import type {ParkScene} from './scene.ts'

type FerryFrame={
 world:ParkScene,actor:ReturnType<typeof friend>,path:ReturnType<typeof gardenRoute>,
 elapsed:number,time:number,ui:ReturnType<typeof parkPanel>,focus:T.Vector3,look:T.Vector3,eye:T.Vector3,
 dt:number,aspect:number,leaving:boolean
}
export function ferryFrame({world,actor,path,elapsed,time,ui,focus,look,eye,dt,aspect,leaving}:FerryFrame){
  const {ferry,scene}=world
  const p=actor.root.position
  // Returning guests retrace the promenade, then walk up to the platform.
  if(leaving&&path.length){
   const q=stride(p,path,dt*11.4),dx=q.x-p.x,dz=q.z-p.z
   if(dx||dz)actor.root.rotation.y=Math.atan2(dx,dz)
   p.set(q.x,.04,q.z)
   actor.animate(time,1,false,Math.hypot(dx,dz))
   elapsed=0
  }
  if(elapsed>1.15)ui.hint.textContent=''
  const progress=leaving?Math.max(0,crossingSeconds-elapsed):Math.min(crossingSeconds,elapsed)
  const shore=T.MathUtils.smoothstep(progress,seaTime,crossingSeconds)
  const {yaw}=ferry.tick(time,leaving?1-Math.min(1,progress/seaTime):Math.min(1,progress/seaTime),leaving)
  ferry.sign.visible=shore<.5
  const turn=T.MathUtils.smoothstep(progress,seaTime-.44,seaTime+.26)
  ferry.deck.getWorldPosition(focus)
  if(progress<seaTime){
   if(actor.root.parent!==ferry.deck)ferry.deck.add(actor.root)
   p.set(0,0,0)
   const face=leaving?1.11:1.11-.81*(1-T.MathUtils.smoothstep(progress,.38,1.97))
   actor.root.rotation.y=T.MathUtils.lerp(face,leaving?0:Math.PI,turn)
   actor.animate(time,0,!leaving&&elapsed<1.66||leaving&&progress<1.62)
  }else if(!path.length){
   if(actor.root.parent!==scene)scene.attach(actor.root)
   const prev=p.z
   const z=T.MathUtils.lerp(focus.z,13,shore)
   p.set(focus.x*(1-shore),quayHeight(z),z)
   actor.root.rotation.set(0,(leaving?0:Math.PI)+(1-turn)*(1.11-(leaving?0:Math.PI)),0)
   actor.animate(time,1,false,Math.abs(prev-p.z))
  }
  const walkView=Math.max(19,10.4/aspect)
  if(leaving&&path.length){
   look.set(p.x,1,p.z-3.25)
   eye.copy(look).add(focus.set(0,walkView*.64,walkView*1.02))
  }else{
   if(progress>=seaTime)focus.copy(p)
   const zoom=Math.max(1,.81/aspect)
   const panor=T.MathUtils.smoothstep(progress,.48,seaTime)
   const mobile=T.MathUtils.smoothstep(aspect,.45,.925)
   look.set(focus.x*(1-(.09+.046*panor)*mobile),1.43,focus.z-(1.34+1.94*mobile)-1.45*panor)
   eye.set(focus.x+(8.59-5.92*panor)*zoom*(.68+.32*mobile),5.57+3.05*panor,focus.z+(8.6+2.9*panor)*zoom)
   if(leaving)eye.x-=yaw*1.3
   look.lerp(new T.Vector3(focus.x,1,focus.z-2.76),shore)
   eye.lerp(new T.Vector3(focus.x,1+walkView*.724,focus.z-2.76+walkView*.934),shore)
  }
  return {shore,elapsed,finished:elapsed>=crossingSeconds}
 }
