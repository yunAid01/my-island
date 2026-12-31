import type * as T from 'three'
import {ground} from '../../../world/travel/journey.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import type {siruModel} from '../visual/siru.ts'

type Host={x:number,y:number,z:number,yaw:number,speed:number,social:string|undefined,near:boolean,roaming:boolean}
// 시루 keeps to 혜린's side: always the same one at home, and by the hand on a walk.
export function siruBeside(siru:ReturnType<typeof siruModel>,rig:ReturnType<typeof neighborModel>,pose:Host,p:T.Vector3,time:number,dt:number){
 const dog=siru.root,{social,near}=pose,turn=rig.root.rotation.y,s=Math.sin(turn),c=Math.cos(turn)
 const x=pose.x+(pose.roaming?-.85*c-.45*s:1.192),z=pose.z+(pose.roaming?.85*s-.45*c:.528)
 dog.visible=true
 dog.position.set(x,ground('home',0,x,z)??pose.y,z)
 const look=social==='pet-talk'?Math.atan2(pose.x-x,pose.z-z):near?Math.atan2(p.x-x,p.z-z):pose.yaw
 if(social==='pet-talk'){
  const dogAim=Math.atan2(x-pose.x,z-pose.z)-turn
  rig.head.rotation.y=Math.max(-.6,Math.min(.6,Math.atan2(Math.sin(dogAim),Math.cos(dogAim))))
 }
 const swing=look-dog.rotation.y
 dog.rotation.y+=Math.atan2(Math.sin(swing),Math.cos(swing))*(1-Math.exp(-dt*7))
 siru.tick(time,pose.speed,near)
}
