import {advanceMineSwing,validMineMotion} from '../../world/forge/mine-motion.ts'
import {inHand} from '../forge/mine-gear.ts'
import {applyAvatar} from './player-avatar.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import * as T from 'three'
import {advanceSnack,type Snack} from '../../world/plaza/snack.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {sameRoom,type RoomKey} from '../../world/homes/indoor-presence.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {dressPlayer} from '../player-clothes.ts'
import {contactShade} from '../sky/daylight.ts'
import {peerMotion} from '../../world/social/peer-motion.ts'
import {selectedWorld} from '../online/island-storage.ts'
import {siruLook} from '../../world/pets/pet-looks.ts'
import {siruWorn} from '../vehicles/siru-rail.ts'
import {siruOwner} from '../../world/pets/travel-pet-visitors.ts'
import {travelPetFollowers} from '../travel/travel-pet-follow.ts'

import {seatAt} from '../../world/homes/room-seats.ts'
import {seatedFriends} from './seated.ts'
import type {Company} from '../room/room-company.ts'

export type IndoorView={
 company?:Company,
 key:RoomKey,scene:T.Scene,camera:T.PerspectiveCamera,actor:T.Group,host?:T.Group,
 clear:(x:number,z:number)=>boolean,snack?:Snack
}

export function indoorPose({actor,key,snack}:IndoorView){
 const {x,y,z}=actor.position
 return {zone:'room' as const,room:key,seed:0,x,y,z,yaw:actor.rotation.y,wave:false,action:'',age:0,...(snack?{snack}:{})}
}

// Both arrivals use the same doorway. Separate overlapping silhouettes locally,
// also handling a room that has fewer extensions than the sender's room.
function floorPoint(view:IndoorView,p:Pose,taken:T.Vector3[]){
 const fits=(x:number,z:number)=>view.clear(x,z)&&taken.every(a=>Math.hypot(a.x-x,a.z-z)>=1.48)
 const y=T.MathUtils.clamp(p.y,0,.05)
 if(fits(p.x,p.z))return new T.Vector3(p.x,y,p.z)
 const side=p.role%2?1:-1
 for(const center of [p,view.actor.position]){
  for(let r=1.72;r<10;r+=.55){
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=center.x+side*r*Math.cos(a),z=center.z-r*Math.sin(a)
    if(fits(x,z))return new T.Vector3(x,y,z)
   }
  }
 }
 return view.actor.position.clone()
}

// A friend right in front of the lens would fill the screen. Only one standing on
// the line from the lens to the player steps out of the picture; once hidden it
// takes a little more room to come back, so nobody flickers at the edge.
const eyes=new T.Vector3(),sight=new T.Line3(),nearest=new T.Vector3()
function coversLens(lens:T.Vector3,player:T.Vector3,friend:T.Vector3,hidden:boolean){
 const slack=hidden?.2:0
 eyes.copy(friend).y+=1.5
 if(eyes.distanceTo(lens)>2.9+slack)return false
 sight.start.copy(lens);sight.end.copy(player).y+=1.3
 return sight.closestPointToPoint(eyes,true,nearest).distanceTo(eyes)<1.05+slack
}

// Outdoor actors keep their own equipment and scene parents throughout a visit.
// Friends never touch the lens: each player's camera follows only that player,
// whoever comes in, leaves or stands at the far end of the room.
export function roommates(){
 const received=new WeakMap<Pose,number>()
 const actors=new Map<number,ReturnType<typeof friend>>()
 const motion=Array.from({length:5},()=>peerMotion(.5,5))
 const seated=seatedFriends()
 let scene:T.Scene|undefined
 const followerScenes=new WeakMap<T.Scene,ReturnType<typeof travelPetFollowers>>()
 function clear(){
  for(const {root} of actors.values())root.removeFromParent()
  if(scene)followerScenes.get(scene)?.detach()
  scene=undefined
 }
 function draw(view:IndoorView,poses:readonly Pose[],t:number,dt:number,localRole?:number){
  if(scene!==view.scene){clear();scene=view.scene}
  const peers=poses.filter(p=>sameRoom(p,view.key))
  for(const [role,{root}] of actors)if(!peers.some(p=>p.role===role))root.removeFromParent()
  const taken=[view.actor.position],company=view.company,seats=company?.seats()??[]
  company?.held.clear()
  if(view.host)taken.push(view.host.position)
  for(const p of peers){
   let actor=actors.get(p.role)
   if(!actor){
    actor=friend(view.scene,p.role%2===1)
    if(p.role===2||p.role===3)guestStyle(actor.root,p.role)
    contactShade(actor.root,1.55)()
    actors.set(p.role,actor)
    actor.root.removeFromParent()
   }
   const {root}=actor
   // A friend on a seat stays exactly there, however close to somebody else.
   const seat=seatAt(seats,p),goal=seat?new T.Vector3(seat.x,seat.y,seat.z):floorPoint(view,p,taken)
   if(seat)company!.held.set(p.role,seat)
   if(!root.parent)seated.forget(p.role)
   taken.push(goal)
   const frame=motion[p.role]!(p,t,!root.parent,goal)
   if(!root.parent)view.scene.add(root)
   root.position.set(frame.x,frame.y,frame.z)
   root.visible=!coversLens(view.camera.position,view.actor.position,root.position,!root.visible)
   root.rotation.y=frame.yaw
   const moved=seat?0:frame.step,rest=seated.settle(p.role,root,seat,dt)
   const shade=root.getObjectByName('contact-shade');if(shade)shade.visible=!rest
   applyAvatar(root,lookOf(p))
   dressPlayer(root,p.wearing,p.hat)
   actor.animate(seated.asleep(rest)?0:t,moved>.001?1:0,false,moved)
   if(rest)seated.pose(rest,t,company?.typing(rest.seat))
   if(p.action==='mine'&&validMineMotion(p.zone,p.room,p.age)){
    if(!received.has(p))received.set(p,t)
    root.userData.pick??=inHand(0);actor.work('mine',advanceMineSwing(p.age,t-received.get(p)!))
   }else actor.work('',0)
   if(p.snack){
    if(!received.has(p))received.set(p,t)
    actor.snack(advanceSnack(p.snack,t-received.get(p)!))
   }
  }
  const world=selectedWorld(),designated=localRole!==undefined&&siruOwner(world,localRole)
  const activeHyerin=designated||poses.some(p=>siruOwner(world,p.role))
  const residentDog=view.scene.getObjectByName('siru-companion')
  if(residentDog)residentDog.visible=!activeHyerin
  let followers=followerScenes.get(view.scene)
  if(!followers){followers=travelPetFollowers(view.scene,.65);followerScenes.set(view.scene,followers)}
  const owners=peers.filter(p=>siruOwner(world,p.role)).map(p=>({root:actors.get(p.role)!.root,pets:[{role:p.role,id:'siru' as const,look:siruLook(p.siru)}]}))
  if(designated)owners.push({root:view.actor,pets:[{role:localRole!,id:'siru',look:siruWorn()}]})
  followers.walk(owners,dt,t,view.clear)
  return peers.map(p=>p.role).join(',')
 }
 function root(role:number){
  const node=actors.get(role)?.root
  return node?.parent?node:undefined
 }
 return {draw,root,clear}
}
