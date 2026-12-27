import type * as T from 'three'
import {runJoinPilot,type RunJoinFrame} from '../../world/residents/club/run-join-pilot.ts'
import {playerRunFlagPilot} from '../../render/residents/club/player-run-flag-pilot.ts'
import {hillHamletMode} from '../../world/residents/club/hill-hamlet.ts'
// Only explicit nearby-action input joins; normal movement, equipment and
// rewards remain owned by the existing game. Session is per current actor.
export function dkrcRun(){
 const session=runJoinPilot()
 let actor:T.Group|undefined,frame:RunJoinFrame|undefined
 function clear(){
  session.leave();if(actor)playerRunFlagPilot(actor,0,false)
  actor=undefined;frame=undefined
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
  return playerRunFlagPilot(root,t,session.update({...frame,x:root.position.x,z:root.position.z}))
 }
 return {nearby,draw,clear}
}
