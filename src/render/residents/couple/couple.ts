import * as T from 'three'
import {club,type CoupleId} from '../../../world/residents/club/people.ts'
import {coupleAt,prepareCouple,coupleStops} from '../../../world/residents/couple/days.ts'
import {coupleLines} from '../../../world/residents/couple/talk.ts'
import {friend} from '../../people/friends.ts'
import {relaxedReach} from '../../people/player-arm-fit.ts'
import {wander} from '../club/wander.ts'
import {hillHamletMode} from '../../../world/residents/club/hill-hamlet.ts'
import {prepareRoam} from '../../../world/residents/roam/day.ts'
import {clockResident} from '../life/clock-resident.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'

type Rig=ReturnType<typeof neighborModel>
// The players' own figure, walking by the clock instead of by a thumb.
export function heroModel(parent:T.Object3D,id:CoupleId):Rig{
 const me=friend(parent as T.Scene,id==='yejin'),{root}=me,body=root.getObjectByName('portrait-body') as T.Group,head=root.getObjectByName('portrait-head') as T.Group
 const arms=body.children.filter(o=>Math.abs(o.position.x)===.377) as T.Group[]
 // Shared props and tea hold on to a hand and hide the arm above it.
 const hand=(arm:T.Group)=>{const grip=new T.Group();grip.position.y=-relaxedReach;arm.add(grip);return grip}
 let last=NaN,x=NaN,z=NaN
 root.name='couple-'+id
 return {root,body,head,rightHand:hand(arms[0]!),leftHand:hand(arms[1]!),sleeve:id==='yejin'?0xb3e579:0x55cede,sit:()=>me.restPose(last,'lap'),lounge:(_,t)=>me.restPose(t,'floor'),
  animate(t,speed,greet,speaking){
   // The player rig expects metres travelled THIS frame, not a cumulative
   // odometer. Once the old total exceeded 2.6 m it rejected every stride.
   const elapsed=t-last,step=Math.hypot(root.position.x-x,root.position.z-z)
   const distance=elapsed>0&&elapsed<=.5&&step>.00001&&step<=Math.min(1.5,elapsed*5+.05)?step:0
   last=t;x=root.position.x;z=root.position.z
   // A reappearing understudy may be at a new schedule position; never play
   // a stride for that discontinuity. Actual continuous motion drives gait.
   me.animate(t,distance?Math.max(.01,speed):0,greet,distance)
   if(speaking){head.rotation.x+=.07*Math.sin(t*8.5);arms[1]!.rotation.x-=.45+.2*Math.sin(t*3.1)}
  }}
}
export function pair(scene:T.Object3D,reset:()=>void){
 const one=(id:CoupleId)=>{
  const told:string[]=[]
  return clockResident(scene,reset,parent=>heroModel(parent,id),{id,name:club[id].name,at:t=>wander(id,t)??coupleAt(id,t),prepare:(t,ahead)=>hillHamletMode()?prepareRoam(t,ahead):prepareCouple(id,t,ahead),place:stop=>coupleStops[id][stop]!.place,
   lines:(now,hour)=>coupleLines(id,now.speed?'move':coupleStops[id][now.stop]!.scene,hour,told),act(){}})
 }
 return {jiwon:one('jiwon'),yejin:one('yejin')}
}
