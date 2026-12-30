import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import {aside,finished,petAct,type Act,type Order,type Owner} from '../../world/pet-commands/acts.ts'
import type {CompanionModel} from '../travel/travel-pet-follow.ts'

type Point={x:number,z:number}
export type Chasing={key:unknown,act:(place:number,pos:Point,spot:Point,settled:number)=>Act|undefined}
export type Actor=Pick<CompanionModel,'root'|'move'>
type Borrowed={actor:Actor,lift?:T.Object3D,spot:T.Vector3,pos:T.Vector3,yaw:number,roll:number,hop:number,lie:number,order?:unknown,settled?:number}
const {sin,cos,PI}=Math
// Half their height, so rolling over rests on the head instead of sinking in.
const middles:Record<string,number>={'pet-step':.6,'dragon-flight':.69}
const steer=(from:number,to:number,dt:number)=>from+Math.atan2(sin(to-from),cos(to-from))*(1-Math.exp(-dt*13))
// A moment at which each animal's own animation has its eyes closed.
const shut:Record<string,number>={'pet-step':2.65,'dragon-flight':.86,none:2.99}
const plate=new T.Object3D()

/** Borrows only the displayed transform, as the pets' own tricks do. The trail
 * keeps walking underneath, so a pet always has a safe place to return to. */
export function commandStage(){
 const borrowed=new Map<number,Borrowed>()
 /** A pet in the middle of its own trick stays on the trick's stage; anyone else is free again. */
 function giveBack(slot:number){
  const b=borrowed.get(slot)
  if(!b)return
  borrowed.delete(slot)
  const {root}=b.actor
  delete root.userData.commanded
  if(b.lift){b.lift.rotation.z=0;b.lift.position.x=0}
  if(!root.userData.performing){root.matrixAutoUpdate=true;root.updateMatrix()}
 }
 function draw(b:Borrowed,act:Act|undefined,t:number,dt:number,floor:Floor,people:readonly Owner[]){
  const {actor:{root,move},lift,pos}=b
  const goal=act??{x:root.position.x,z:root.position.z,yaw:root.rotation.y,run:false,roll:0,hop:0}
  const dx=goal.x-pos.x,dz=goal.z-pos.z,far=Math.hypot(dx,dz)
  const step=Math.min(far*(1-Math.exp(-dt*11)),dt*(act?.speed??7.5))
  if(far>.0001){pos.x+=dx/far*step;pos.z+=dz/far*step}
  if(!act||act.run||b.settled===undefined)aside(pos,people,floor)
  if(act?.run&&!act.lead)aside(pos,[...borrowed.values()].filter(o=>o!==b).map(o=>o.pos),floor,.8)
  pos.y+=((floor(pos.x,pos.z)??root.position.y)+.008-pos.y)*(1-Math.exp(-dt*18))
  if(far<.09)b.settled??=t
  // On the way back to a walking owner nobody is in place yet, however settled they were at play.
  const running=goal.run||(!act||b.settled===undefined)&&far>.09
  b.yaw=steer(b.yaw,running&&step>.002?Math.atan2(dx,dz):goal.yaw,dt)
  const pose=running?undefined:goal.pose,ease=Math.exp(-dt*14)
  // Interrupted half way over, a pet comes upright by the short way instead of in one jump.
  b.roll=running||!act?Math.atan2(sin(b.roll),cos(b.roll))*ease:goal.roll
  b.hop=act?goal.hop:b.hop*ease
  b.lie+=((running?0:goal.lie??0)-b.lie)*(1-Math.exp(-dt*(act?7:14)))
  const {roll,hop}=b
  // Siru is modelled without the shared dance rig, so his whole body plays along.
  const whole=!lift
  plate.position.copy(pos);plate.scale.copy(root.scale);plate.rotation.set(0,b.yaw,0)
  move(goal.asleep&&!running?shut[lift?.name??'none']!:t,running?step:0,Math.max(.001,dt),pose)
  if(lift){
   const middle=middles[lift.name]!
   lift.position.x=middle*sin(roll);lift.rotation.z=roll
   lift.position.y+=middle*(1-cos(roll))-.15*sin(roll)**2+hop
  }
  if(whole){
   const tall=.8*root.scale.x
   plate.rotation.set(pose?.nod?pose.nod*.5:0,b.yaw+(pose?.spin??0),roll+(pose?.lean??0)*.6)
   plate.scale.y*=1+.4*(pose?.bob??0)
   const shade=root.getObjectByName('contact-shade')
   if(shade)shade.visible=Math.abs(sin(roll/2))<.05
   plate.position.x+=tall*sin(roll);plate.position.y+=tall*(1-cos(roll))-.24*sin(roll)**2+hop+.72*(pose?.hop??0)
  }
  const lying=b.lie>.02,shade=root.getObjectByName('contact-shade')
  if(lying){
   // Down on the back with the tummy up, turned about the middle of the body.
   const tall=(lift?.name==='pet-step'?1.12:1.3)*root.scale.x,down=b.lie*PI/2*.95
   plate.rotation.order='YXZ';plate.rotation.x-=down
   plate.position.x+=tall*.5*sin(b.yaw)*sin(down);plate.position.z+=tall*.5*cos(b.yaw)*sin(down)
   plate.position.y+=.36*root.scale.x*sin(down)
  }
  if(shade&&(lying||shade.userData.lying)){shade.visible=!lying;shade.userData.lying=lying}
  plate.updateMatrix();plate.rotation.order='XYZ'
  root.matrixAutoUpdate=false;root.matrix.copy(plate.matrix);root.matrixWorldNeedsUpdate=true
  return far
 }
 /** Returns true while the owner's order is still being carried out. */
 function play(first:number,actors:readonly (Actor|undefined)[],owner:Owner|undefined,order:Order|undefined,t:number,dt:number,floor:Floor,people:readonly Owner[]=[],chase?:Chasing){
  const going=!!(owner&&(chase||order&&!finished(order,owner,t))),key=chase?.key??order
  let index=0
  actors.forEach((actor,i)=>{
   const slot=first+i,old=borrowed.get(slot)
   if(!actor||!owner||old&&old.actor.root!==actor.root||!actor.root.visible){giveBack(slot);return}
   const {root}=actor
   if(!old&&(!going||!root.matrixAutoUpdate))return
   const b:Borrowed=old??{actor,lift:root.getObjectByName('pet-step')??root.getObjectByName('dragon-flight'),spot:new T.Vector3(),pos:root.position.clone(),yaw:root.rotation.y,roll:0,hop:0,lie:0}
   // A voyage or a long pause moved the real pet away: never glide across the island.
   if(b.pos.distanceToSquared(root.position)>196){giveBack(slot);return}
   borrowed.set(slot,b);root.userData.commanded=true
   if(going&&b.order!==key){b.order=key;b.settled=undefined;b.spot.copy(b.pos)}
   if(!going)b.order=undefined
   const settled=b.settled===undefined?0:t-b.settled
   const act=!going?undefined:chase?chase.act(i,b.pos,b.spot,settled):petAct(order!,owner,b.spot,index++,t,settled,floor,people.filter(p=>p!==owner))
   if(!old&&!act){giveBack(slot);return}
   const far=draw(b,act,t,dt,floor,people)
   const turn=b.yaw-root.rotation.y
   if(!act&&far<.12&&Math.abs(Math.atan2(sin(turn),cos(turn)))<.15&&b.lie<.04&&Math.abs(b.roll)<.1)giveBack(slot)
  })
  return going
 }
 /** Where a carried toy sits: just in front of the smile. */
 function mouth(slot:number,out:T.Vector3){
  const b=borrowed.get(slot)
  if(!b)return
  const [up,ahead]=b.lift?.name==='pet-step'?[.64,.53]:b.lift?[.71,.56]:[1.0,.62]
  return out.set(0,up!+(b.lift?.position.y??0),ahead!).applyMatrix4(b.actor.root.matrix)
 }
 const where=(slot:number)=>borrowed.get(slot)?.pos,facing=(slot:number)=>borrowed.get(slot)?.yaw??0
 return {play,mouth,where,facing,giveBack,clear:()=>{for(const slot of [...borrowed.keys()])giveBack(slot)}}
}
