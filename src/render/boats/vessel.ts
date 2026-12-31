import * as T from 'three'
import {heave,tideLine} from '../../world/harbor/marina.ts'
import type {Place} from '../../world/boats/hulls.ts'
import type {PersonalCraft} from '../../world/boats/personal-fleet.ts'
import {deckPets,petSpot} from '../../world/boats/deck-pets.ts'
import type {Passenger} from '../island-wide/passengers.ts'
import {personalVessel} from './personal-vessels.ts'

const level=new T.Quaternion(),turn=new T.Euler(),spot=new T.Vector3()
const heavy=(id:PersonalCraft)=>id==='yacht'||id==='catamaran'||id==='cruise'?.45:id==='raft'||id==='kayak'?1:.75
/** One drawn boat on the sea of the island: it rides the same waves that are drawn. */
export function vessel(parent:T.Object3D,id:PersonalCraft){
 const model=personalVessel(id),root=model.root,oar=root.getObjectByName('paddle'),calm=heavy(id)
 root.rotation.order='YXZ';parent.add(root)
 root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
 let bank=0,last=0,then=0
 return {
  id,root,
  place(p:Place,speed:number,seconds:number,t:number){
   const dt=Math.min(.1,Math.max(0,t-then)),round=Math.atan2(Math.sin(p.yaw-last),Math.cos(p.yaw-last))
   bank=T.MathUtils.damp(bank,dt?T.MathUtils.clamp(-round/dt*.05*Math.min(1,speed/4),-.12,.12):0,4,dt);last=p.yaw;then=t
   root.position.set(p.x,tideLine+heave(p.x,p.z,seconds),p.z)
   root.rotation.set(calm*.028*Math.sin(t*1.6+p.x)-Math.min(.05,speed*.005),p.yaw,bank+calm*.03*Math.sin(t*1.9+p.z))
   if(oar){oar.position.set(0,model.seat.y+.73,model.seat.z+.5);oar.rotation.z=.1*Math.sin(t*3.4)*Math.min(1,speed)}
  },
  seat:(to:T.Vector3)=>to.copy(model.seat).applyEuler(root.rotation).add(root.position),
  /** Where the hull is when only its rider is known. */
  under:(x:number,z:number,yaw:number):Place=>{spot.copy(model.seat).applyEuler(turn.set(0,yaw,0));return {x:x-spot.x,z:z-spot.z,yaw}},
  sit(actor:Passenger,t:number){this.seat(actor.root.position);actor.ridePose(t,level);actor.root.rotation.set(0,root.rotation.y,0)},
  pet(index:number){const [u,y,v]=petSpot(id,index);spot.set(u,y,v).applyEuler(root.rotation).add(root.position);return {x:spot.x,y:spot.y,z:spot.z,yaw:root.rotation.y,size:deckPets[id].size}}
 }
}
export type Vessel=ReturnType<typeof vessel>
