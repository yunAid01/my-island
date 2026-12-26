import * as T from 'three'
import {openCoach} from './coach.ts'
import {chimneyTop,steamEngine} from './engine.ts'
import {steamPlume} from './steam.ts'
import {truck} from '../../world/island-rail/seats.ts'
import {railScale} from '../../world/island-rail/size.ts'
import {coachOffsets} from '../../world/island-rail/timetable.ts'

export type OnLine=(distance:number)=>{x:number,y:number,z:number}
const spacing=coachOffsets
// The whole train. Every car is held by two points of the line, so each one
// swings through a bend by itself.
export function islandTrain(){
 const root=new T.Group(),engine=steamEngine(),coaches=[openCoach({color:0xc94f3d,cloth:0x3f7a6a}),openCoach({color:0x2f6d78,cloth:0xd89a3e,tail:true})]
 const steam=steamPlume(),cars=[engine,...coaches],a=new T.Vector3(),b=new T.Vector3();root.name='island-train'
 cars.forEach(c=>{c.root.scale.setScalar(railScale);root.add(c.root)});engine.root.add(steam.mesh)
 return {root,cars,tick(t:number,distance:number,speed:number,line:OnLine){
  cars.forEach((car,i)=>{
   const p=line(distance+spacing[i]!+truck),q=line(distance+spacing[i]!-truck)
   a.set(p.x,p.y,p.z);b.set(q.x,q.y,q.z);car.root.position.copy(a).add(b).multiplyScalar(.5)
   a.sub(b);car.root.rotation.set(-Math.atan2(a.y,Math.hypot(a.x,a.z)),Math.atan2(a.x,a.z),speed*.0009*Math.sin(t*7+i*1.7),'YXZ')
   car.roll(distance/railScale)
  })
  steam.tick(t,speed,chimneyTop)
 }}
}
