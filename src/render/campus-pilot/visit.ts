import {viewRatio} from '../draw/view-size.ts'
import * as T from 'three'
import {campusScene} from './index.ts'
import {campusEntry,campusWalk,campusWalkY,type CampusPoint} from '../../world/campus-pilot/walk.ts'
import {friend} from '../people/friends.ts'
import {guestStyle} from '../people/guest-style.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import {campusVisitHud} from './visit-hud.ts'
export type CampusOptions={role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,reset:()=>void,leave:()=>void}
export function campusVisit(ctx:CampusOptions){
 let world:ReturnType<typeof campusScene>|undefined,actor:ReturnType<typeof friend>|undefined,role=-1
 let active=false,at:CampusPoint={...campusEntry},yaw=Math.PI
 const camera=new T.PerspectiveCamera(48,1,.1,290)
 function leave(){if(!active)return;active=false;hud.root.hidden=true;hud.stick.reset();document.body.classList.remove('campus-playing');ctx.reset();ctx.leave()}
 const hud=campusVisitHud(()=>active&&!document.querySelector('dialog[open]'),leave)
 function renderActor(){
  const r=ctx.role()
  if(actor&&r===role)return
  actor?.root.removeFromParent();role=r;actor=friend(world!.scene,r%2===1)
  if(r===2||r===3)guestStyle(actor.root,r)
  applyAvatar(actor.root,ctx.avatar());dressPlayer(actor.root,ctx.wearing(),ctx.hat())
 }
 function enter(){
  if(active)return false
  world??=campusScene({low:innerWidth<700});renderActor()
  at={...campusEntry};yaw=Math.PI;active=true;hud.root.hidden=false
  document.body.classList.add('campus-playing');ctx.reset();hud.stick.reset()
  camera.position.set(at.x+10,campusWalkY(at)+13,at.z+19)
  return true
 }
 const target=new T.Vector3()
 function frame(renderer:T.WebGLRenderer,dt:number,clock:number){
  if(!active||!world||!actor)return
  if(document.querySelector('dialog[open]'))hud.stick.reset()
  const [x,z]=hud.stick.push(),next=campusWalk(at,x,z,dt),d=Math.hypot(next.x-at.x,next.z-at.z)
  if(d>.001)yaw=Math.atan2(next.x-at.x,next.z-at.z)
  at=next;const y=campusWalkY(at)
  actor.root.position.set(at.x,y+.12,at.z);actor.root.rotation.y=yaw;actor.animate(clock,d>.001?1:0,false,d)
  camera.aspect=viewRatio();camera.fov=camera.aspect<1?58:46;camera.updateProjectionMatrix()
  target.set(at.x+10,y+13,at.z+19);camera.position.lerp(target,1-Math.exp(-Math.min(.1,dt)*6))
  camera.lookAt(at.x,y+1,at.z-3);renderer.render(world.scene,camera)
 }
 return {enter,open:()=>active,frame,return:leave,point:()=>({...at,y:campusWalkY(at)+.12,yaw})}
}
