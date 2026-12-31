import {restAtSea} from '../highland/rest.ts'
import {applyAvatar,expectFriends} from './player-avatar.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import {workDuration} from '../../world/farming/farm-motion.ts'
import {carriedOn} from '../../world/combat/beat.ts'
import {advanceSnack} from '../../world/plaza/snack.ts'
import * as T from 'three'
import {samePlace,peerLift,type Pose} from '../../world/talk/pair.ts'
import {memberCount} from '../../world/homes/house-lots.ts'
import type {Region} from '../../world/land/terrain.ts'
import {isPlay} from '../../world/fair/play.ts'
import {isWeapon} from '../../world/forge/equipment.ts'
import {impact} from '../combat/impact.ts'
import {friend} from './friends.ts'
import type {FriendLine} from '../fishing/angling/friend-lines.ts'
import {inSlidePose,inSwimPose,waterparkPools} from '../../world/waterpark/waterpark.ts'
import {mount} from '../wildlife/mount.ts'
import {guestStyle} from './guest-style.ts'
import {afloat,seatPassenger} from '../island-wide/passengers.ts'
import {outfit} from '../wardrobe/outfit.ts'
import {dressPlayer} from '../player-clothes.ts'
import {contactShade} from '../sky/daylight.ts'
import {heightOver} from '../../world/vehicles/dragon-flight.ts'
import {peerMotion} from '../../world/social/peer-motion.ts'
import {peerSwing,type HammerAct} from '../../world/monsters/toy-hammer.ts'

// The existing vehicle and pet rigs have two local seats. Chat and position packets
// always use the global seat number, including when a visitor is the local player.
type Actor=ReturnType<typeof friend>
export function onlineVisitors(scene:T.Scene,local:readonly Actor[],role:number,capacity=memberCount()){
 const base=role-role%2
 const ordered=Array.from({length:capacity},(_,slot)=>slot===base||slot===base+1?local[slot-base]!:friend(scene,slot%2===1))
 for(const i of [2,3] as const)if(ordered[i])guestStyle(ordered[i].root,i)
 const actors=ordered.flatMap((actor,slot)=>{
  if(slot===base||slot===base+1)return []
  const i=slot%2
  const {root}=actor
  const shadow=contactShade(root,1.65)
  const ride=mount(actor)
  const wardrobe=new Map<Region,T.Group>()
  root.visible=false
  let last:Pose|undefined,stamp=0,line:FriendLine|undefined
  const motion=peerMotion(1),swingOf=peerSwing()
  function hide(){
   root.visible=false
   last=undefined
   line?.(root)
   ride(undefined,0,0)
  }
  function draw(p:Pose|null,zone:Region,seed:number,t:number,dt:number,world:number,hit:number,away?:number,act?:HammerAct,fishing?:FriendLine){
   line=fishing
   if(!p||!samePlace(p,zone,seed)){hide();return}
   if(!root.visible||last?.zone!==zone){
    if(zone!=='home'&&!wardrobe.has(zone))wardrobe.set(zone,outfit(root,zone,i))
    wardrobe.forEach((coat,key)=>coat.visible=key===zone)
   }
   if(p!==last){last=p;stamp=t}
   const since=t-stamp,age=p.age+since
   const frame=motion(p,t,!root.visible)
   root.visible=true
   root.position.set(frame.x,frame.y,frame.z)
   root.rotation.y=p.action==='hammer'?p.yaw:frame.yaw
   root.rotation.z=T.MathUtils.damp(root.rotation.z,p.fall?1.25:root.userData.bank??0,12,dt)
   const step=(p.deck?.[3]??-1)>=0?root.userData.stride as number|undefined??0:frame.step
   root.userData.deck=p.deck
   applyAvatar(root,lookOf(p))
   dressPlayer(root,p.wearing,p.hat)
   impact.friend?.(root,p.fight);actor.animate(t+slot*.46,step>.001?1:0,p.wave,step,p.fishing?'':p.tool,p.relic,p.gear)
   const move=p.action
   const task=!isPlay(move)&&!isWeapon(move)&&move!=='fish'&&age<workDuration(move)?move:''
   actor.work(task,age,zone==='home'?p.crop:zone)
   actor.cast(p.fishing,since)
   const joy=line?.(root,p.fishing,since,p.gear)
   if(joy)actor.cheer(t,joy.lift,joy.pose)
   if(isWeapon(move))actor.strike(move,carriedOn(p.age,since))
   const swing=move==='hammer'?swingOf(p,t):age
   actor.play(isPlay(move)&&swing!==undefined?move:'',world,swing??0,hit,undefined,away,act)
   ride(p.vehicle,t,step,undefined,p.vehicle==='dragon'?heightOver(zone,seed,root.position):0)
   if(!p.vehicle)actor.snack(advanceSnack(p.snack,since))
   if(zone==='home'&&!p.vehicle){
    if(inSwimPose(root.position.x,root.position.y,root.position.z))actor.swim(t,step>.001,root.position.x>waterparkPools[1].left)
    else if(inSlidePose(root.position.x,root.position.y,root.position.z))actor.slide(t)
   }
   root.userData.dizzy=p.dizzy
   if(zone==='home'&&!p.vehicle)restAtSea(actor,t+slot*.46)
   if(p.rail)seatPassenger(actor,p.role,world,t+slot*.46)
   if(p.boat?.on)afloat.seat?.(p.role,p.boat,actor,t+slot*.46)
   const lift=peerLift(p,since)
   if(lift)root.getObjectByName('portrait-body')!.position.y+=lift
   shadow(lift,true,root.userData.drop)
  }
  return {slot,draw,hide}
 })
 expectFriends(ordered.map(a=>a.root))
 return {
  ordered,
  hide(){for(const a of actors)a.hide()},
  draw(get:(n:number)=>Pose|null,zone:Region,seed:number,t:number,dt:number,world:number,hits:readonly number[]=[],away:readonly (number|undefined)[]=[],acts:readonly HammerAct[]=[],fishing?:FriendLine){
   for(const a of actors)a.draw(get(a.slot),zone,seed,t,dt,world,hits[a.slot]??0,away[a.slot],acts[a.slot],fishing)
  }
 }
}
