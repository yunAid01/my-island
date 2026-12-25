import {advanceMineSwing,validMineMotion} from '../world/mine-motion.ts'
import {inHand} from './mine-gear.ts'
import {applyAvatar} from './player-avatar.ts'
import * as T from 'three'
import {advanceSnack,type Snack} from '../world/snack.ts'
import type {Pose} from '../world/pair.ts'
import {sameRoom,type RoomKey} from '../world/indoor-presence.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {dressPlayer} from './player-clothes.ts'
import {contactShade} from './daylight.ts'

export type IndoorView={
 key:RoomKey,scene:T.Scene,camera:T.PerspectiveCamera,actor:T.Group,host?:T.Group,
 clear:(x:number,z:number)=>boolean,focus:boolean,snack?:Snack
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

function setZoom(camera:T.PerspectiveCamera,value:number){
 if(camera.zoom===value)return
 camera.zoom=value
 camera.updateProjectionMatrix()
}

// Outdoor actors keep their own equipment and scene parents throughout a visit.
export function roommates(){
 const received=new WeakMap<Pose,number>()
 const actors=new Map<number,ReturnType<typeof friend>>()
 const point=new T.Vector3()
 let scene:T.Scene|undefined,camera:T.PerspectiveCamera|undefined
 function clear(){
  for(const {root} of actors.values())root.removeFromParent()
  if(camera)setZoom(camera,1)
  scene=camera=undefined
 }
 function draw(view:IndoorView,poses:readonly Pose[],t:number,dt:number){
  if(scene!==view.scene){clear();scene=view.scene;camera=view.camera}
  const peers=poses.filter(p=>sameRoom(p,view.key))
  for(const [role,{root}] of actors)if(!peers.some(p=>p.role===role))root.removeFromParent()
  const taken=[view.actor.position]
  if(view.host)taken.push(view.host.position)
  const lens=view.camera
  lens.updateMatrixWorld()
  let zoom=1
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
   const goal=floorPoint(view,p,taken)
   taken.push(goal)
   const distance=root.position.distanceTo(goal)
   const snap=!root.parent||distance>5
   if(!root.parent)view.scene.add(root)
   const u=snap?1:1-Math.exp(-dt*14)
   root.position.lerp(goal,u)
   const delta=p.yaw-root.rotation.y
   root.rotation.y=snap?p.yaw:root.rotation.y+Math.atan2(Math.sin(delta),Math.cos(delta))*u
   const moved=snap?0:distance*u
   applyAvatar(root,p.avatar)
   dressPlayer(root,p.wearing,p.hat)
   actor.animate(t,moved>.001?1:0,false,moved)
   if(p.action==='mine'&&validMineMotion(p.zone,p.room,p.age)){
    if(!received.has(p))received.set(p,t)
    root.userData.pick??=inHand(0);actor.work('mine',advanceMineSwing(p.age,t-received.get(p)!))
   }else actor.work('',0)
   if(p.snack){
    if(!received.has(p))received.set(p,t)
    actor.snack(advanceSnack(p.snack,t-received.get(p)!))
   }
   if(!view.focus)for(const height of [0,1.65,2.4]){
    point.copy(root.position);point.y+=height
    point.applyMatrix4(lens.matrixWorldInverse)
    // Include the head silhouette, especially at the edge of a portrait screen.
    point.x=Math.abs(point.x)+.93
    point.applyMatrix4(lens.projectionMatrix)
    zoom=Math.min(zoom,lens.zoom*.92/Math.abs(point.x),lens.zoom*.84/Math.abs(point.y))
   }
  }
  setZoom(lens,view.focus||!peers.length?1:Math.max(.1,Math.min(zoom,lens.zoom+dt*.65)))
  return peers.map(p=>p.role).join(',')
 }
 function root(role:number){
  const node=actors.get(role)?.root
  return node?.parent?node:undefined
 }
 return {draw,root,clear}
}
