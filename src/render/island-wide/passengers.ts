import * as T from 'three'
import {railClock} from '../../world/island-rail/footing.ts'
import {petAt,riderAt} from '../../world/island-rail/seats.ts'
import type {friend} from '../friends.ts'

const level=new T.Quaternion(),hip=.4
// Sets a friend down on the bench of their own seat in the moving coach.
export function seatPassenger(actor:Pick<ReturnType<typeof friend>,'root'|'ridePose'>,role:number,seconds:number,t:number){
 const p=riderAt(role,railClock()??seconds)
 actor.ridePose(t,level)
 actor.root.position.set(p.x,p.y-hip,p.z);actor.root.rotation.set(0,p.yaw,0)
 return p
}
export type Pet={root:T.Group,move:(t:number,distance:number,dt:number)=>void}
const own=new WeakMap<T.Object3D,number>(),sitting=.62,fits=[0,2,1,3]
export function fitPet(root:T.Object3D,size:number){
 if(!own.has(root))own.set(root,root.scale.x)
 root.scale.setScalar(own.get(root)!*size)
}
// A friend's pets ride in the same coach. They are drawn a little smaller there
// and get their own size back as soon as they are set down.
export function seatPets(pets:readonly (Pet|undefined)[],role:number,t:number,dt:number){
 pets.forEach((pet,i)=>{
  if(!pet)return
  // Every screen gives the dragon the same place, whatever order the team is in.
  const p=petAt(role,role%2?fits[i]!:i,railClock()??0),r=pet.root
  fitPet(r,sitting);r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.yaw,0)
  pet.move(t+role*1.2+i*.68,0,dt)
 })
}
export const petSeat=(role:number,index:number)=>({...petAt(role,index,railClock()??0),size:sitting})
export function setDown(root:T.Object3D){const size=own.get(root);if(size!==undefined){root.scale.setScalar(size);own.delete(root)}}
