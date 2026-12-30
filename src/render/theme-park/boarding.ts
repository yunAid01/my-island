import * as T from 'three'
import type {friend} from '../people/friends.ts'
import type {parkPanel} from '../park/park-panel.ts'
import type {Attraction} from '../../world/park/ride-party.ts'
import {rideNames} from '../../world/park/theme-park.ts'
import {boardingStage,boardingSteps,boardingPrep,restraintFor} from '../../world/park/ride-boarding.ts'
import {guideCheck} from '../../world/park/park-voices.ts'
import {restraint} from '../vehicles/ride-restraint.ts'
import {rideHead} from './ride-head.ts'

type ParkActor=ReturnType<typeof friend>
export function rideBoarding(ui:ReturnType<typeof parkPanel>){
 let belts:ReturnType<typeof restraint>[]=[],seatHomes:T.Vector3[]=[],boardShown=''
 // Every seated rider gets the ride's restraint at their own seat; the
 // frame loop then plays the boarding steps before the ride clock runs.
 function buckle(kind:Attraction,people:readonly ParkActor[]){
  unbuckle()
  for(const p of people){
   const seat=p.root.parent
   if(!seat)continue
   const b=restraint(seat,restraintFor(kind).style,p.root.scale.x)
   b.root.position.copy(p.root.position);b.close(0)
   belts.push(b);seatHomes.push(p.root.position.clone())
  }
  boardShown=''
 }
 function unbuckle(){belts.forEach(b=>b.remove());belts=[];seatHomes=[]}
 function boardingHud(kind:Attraction,b:ReturnType<typeof boardingStage>,seconds:number,site:number){
  const name=kind==='coaster'?'롤러코스터':kind==='bumper'?'범퍼카':rideNames[kind]
  const steps=boardingSteps.map((s,i)=>(i<b.index?'✔ ':i===b.index?'▶ ':'')+(s.id==='bar'?restraintFor(kind).label:s.label)).join('  ·  ')
  const line=b.id==='go'?name:b.id==='check'?guideCheck(site):steps
  if(boardShown!==line){ui.hint.textContent=line;boardShown=line}
  return b.id==='go'?'':name+' 탑승 준비 · '+Math.max(1,Math.ceil(boardingPrep-seconds))+'초 뒤 출발'
 }
 // Riders walk in from the entrance side of their seat while sitting down.
 function walkIn(riders:readonly ParkActor[],b:ReturnType<typeof boardingStage>,from:{x:number,z:number},time:number,focus:T.Vector3){
  riders.forEach((r,i)=>{
   const home=seatHomes[i],seat=r.root.parent
   if(!home||!seat)return
   r.root.position.copy(home)
   if(b.walk>=1)return
   seat.getWorldPosition(focus)
   const out=new T.Vector3(from.x-focus.x,0,from.z-focus.z)
   if(out.lengthSq()<1e-4)out.set(1,0,0)
   out.normalize().multiplyScalar(1.5*(1-b.walk)).add(focus)
   seat.worldToLocal(out)
   r.root.position.add(out.sub(seat.worldToLocal(focus.clone())))
   r.root.position.y+=.05*Math.abs(Math.sin(time*9))*(1-b.walk)
  })
 }
 function close(bar:number){belts.forEach(b=>b.close(bar))}
 return {buckle,unbuckle,boardingHud,walkIn,close,see:rideHead(ui)}
}
