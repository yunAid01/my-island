import * as T from 'three'
import {onMap,type Court,type Sport} from '../../world/sports/courts.ts'
import {walkAt} from '../../world/sports/rival.ts'
import type {Side,Walk} from '../../world/sports/rules.ts'
import type {Avatar} from '../../world/wardrobe/avatar.ts'
import {friend} from '../people/friends.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {contactShade} from '../sky/daylight.ts'
import {racket} from './gear.ts'
import {moveTime,sportPose,type Move} from './pose.ts'

export type Actor=ReturnType<typeof friend>
/** Who of the island plays along, a sport each. */
export const rivals:Record<Sport,{name:string,look:Avatar}>={
 tennis:{name:'서연',look:'seoyeon'},hoops:{name:'범진',look:'beomjin'},futsal:{name:'태영',look:'taeyoung'}}
export type Doing={move:Move,at:number}
const rackets=new WeakMap<Actor,T.Group>()
/** The racket is in the hand only while somebody plays. */
function hand(actor:Actor,arm:T.Object3D|undefined,color:number){
 let r=rackets.get(actor)
 if(!arm){if(r)r.visible=false;return}
 if(!r){r=racket(color);r.position.set(0,-.33,.02);r.rotation.x=-.5;arm.add(r);rackets.set(actor,r)}
 r.visible=true
}
export const putAway=(actor:Actor)=>hand(actor,undefined,0)
export function posePlayer(actor:Actor,sport:Sport,side:Side,has:boolean,doing:Doing|undefined,now:number,t:number,charge?:number){
 const age=doing?.move?(now-doing.at)/1000:0,move=doing?.move&&age>=0&&age<moveTime[doing.move]?doing.move:''
 actor.sport(rig=>{
  if(sport==='tennis')hand(actor,rig.arms[0],side<0?0xd9573f:0x3c7fc0);else putAway(actor)
  sportPose(rig,sport,has,move,age,t,charge)
 })
}
export function rivalFigure(scene:T.Scene,sport:Sport){
 const actor=friend(scene,true),{root}=actor,last=new T.Vector3();contactShade(root,1.65)
 root.name='court-rival-'+sport;root.visible=false
 return {actor,hide(){root.visible=false},draw(c:Court,y:number,side:Side,walk:Walk,look:{x:number,z:number},doing:Doing|undefined,has:boolean,now:number,t:number,dt:number){
  const p=walkAt(sport,walk,now),{x,z}=onMap(c,p.u,p.v),moved=root.visible?Math.hypot(x-last.x,z-last.z):0
  root.visible=true;root.position.set(x,y,z);last.set(x,y,z)
  const to=Math.atan2(look.x-x,look.z-z),turn=Math.atan2(Math.sin(to-root.rotation.y),Math.cos(to-root.rotation.y));root.rotation.y+=turn*(1-Math.exp(-dt*10))
  applyAvatar(root,rivals[sport].look)
  actor.animate(t,moved>.002?1:0,false,Math.min(.2,moved));posePlayer(actor,sport,side,has,doing,now,t)
 }}
}
