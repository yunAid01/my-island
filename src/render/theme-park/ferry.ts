import * as T from 'three'
import {stride} from '../../world/land/footpath.ts'
import type {gardenRoute} from '../../world/park/park-garden-district.ts'
import {crossingSeconds,quayHeight,seaTime} from '../park/park-harbour.ts'
import type {parkPanel} from '../park/park-panel.ts'
import type {friend} from '../people/friends.ts'
import type {ParkScene} from './scene.ts'

type FerryFrame={
 world:ParkScene,actor:ReturnType<typeof friend>,path:ReturnType<typeof gardenRoute>,
 elapsed:number,time:number,ui:ReturnType<typeof parkPanel>,focus:T.Vector3,look:T.Vector3,eye:T.Vector3,
 dt:number,aspect:number,leaving:boolean
}
export function ferryFrame({world,actor,path,elapsed,time,ui,focus,look,eye,dt,aspect,leaving}:FerryFrame){
  const {ferry,scene}=world
  const p=actor.root.position
  // Returning guests retrace the promenade, then walk up to the ship.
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
  ferry.tick(time,leaving?1-Math.min(1,progress/seaTime):Math.min(1,progress/seaTime),leaving)
  ferry.sign.visible=shore<.5
  const turn=T.MathUtils.smoothstep(progress,seaTime-.44,seaTime+.26)
  ferry.deck.getWorldPosition(focus)
  if(progress<seaTime){
   if(actor.root.parent!==ferry.deck)ferry.deck.add(actor.root)
   p.set(0,0,0)
   actor.root.rotation.y=Math.PI*(leaving?turn<.5?.92:0:1)-.35*(1-turn)*(leaving?0:1)
   actor.animate(time,0,!leaving&&elapsed<1.66||leaving&&progress<1.62)
  }else if(!path.length){
   if(actor.root.parent!==scene)scene.attach(actor.root)
   const prev=p.z
   const z=T.MathUtils.lerp(focus.z,13,shore)
   p.set(focus.x*(1-shore),quayHeight(z),z)
   actor.root.rotation.set(0,leaving?0:Math.PI,0)
   actor.animate(time,1,false,Math.abs(prev-p.z))
  }
  const walkView=Math.max(19,10.4/aspect)
  if(leaving&&path.length){
   look.set(p.x,1,p.z-3.25)
   eye.copy(look).add(focus.set(0,walkView*.64,walkView*1.02))
  }else{
   // The camera waits over the landing while the ship comes in or leaves; as
   // people come ashore it rises over her to the usual view from behind.
   if(progress>=seaTime)focus.copy(p)
   const zoom=Math.max(1,.95/aspect),swing=T.MathUtils.smoothstep(shore,.1,.95),lift=T.MathUtils.smoothstep(shore,.04,.55),mix=T.MathUtils.lerp
   look.set(focus.x,mix(focus.y+.75,1,swing),focus.z-2.76*swing)
   eye.set(mix((leaving?-6.2:6.2)*Math.min(1.15,zoom),0,swing),mix(4.4+1.2*zoom,1+walkView*.724,lift),mix(19.7,focus.z-2.76+walkView*.934,swing))
  }
  return {shore,elapsed,finished:elapsed>=crossingSeconds}
 }
