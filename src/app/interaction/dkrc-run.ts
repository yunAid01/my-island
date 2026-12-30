import type * as T from 'three'
import {runJoinPilot,type RunJoinFrame} from '../../world/residents/club/run-join-pilot.ts'
import {playerRunFlagPilot} from '../../render/residents/club/player-run-flag-pilot.ts'
import {hillHamletMode} from '../../world/residents/club/hill-hamlet.ts'
// Only explicit nearby-action input joins; normal movement, equipment and
// rewards remain owned by the existing game. Session is per current actor.
export function dkrcRun(){
 const session=runJoinPilot()
 let actor:T.Group|undefined,frame:RunJoinFrame|undefined,last:{t:number,x:number,z:number}|undefined,speed=0,vx=0,vz=0
 function clear(){
  session.leave();if(actor)playerRunFlagPilot(actor,0,false)
  actor=undefined;frame=undefined;last=undefined;speed=vx=vz=0
 }
 function nearby(root:T.Group,next:RunJoinFrame){
  if(hillHamletMode()!==4){clear();return}
  if(actor!==root){clear();actor=root}
  frame=next
  const label=session.label(frame)
  if(!label)return
  return {label,run:()=>{
   if(!frame)return
   if(session.update(frame))session.leave()
   else session.join(frame)
  }}
 }
 function draw(root:T.Group,t:number){
  if(root!==actor||!frame){clear();return false}
  const {x,z}=root.position,dt=last?t-last.t:0
  const valid=last&&dt>0&&dt<.3
  const dx=valid?(x-last!.x)/dt:0,dz=valid?(z-last!.z)/dt:0,cap=Math.max(1,Math.hypot(dx,dz)/4.5),f=valid?1-Math.exp(-dt*18):1
  vx+=(dx/cap-vx)*f;vz+=(dz/cap-vz)*f;speed=Math.min(1,Math.hypot(vx,vz)/3)
  last={t,x,z}
  return playerRunFlagPilot(root,t,session.update({...frame,x,z}),speed,{x:vx,z:vz})
 }
 return {nearby,draw,clear}
}
