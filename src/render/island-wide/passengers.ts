import * as T from 'three'
import {railClock} from '../../world/island-rail/footing.ts'
import {petAt,riderAt} from '../../world/island-rail/seats.ts'
import {roadDeck} from '../../world/homestead/roads.ts'
import type {friend} from '../people/friends.ts'
import type {Boating} from '../../world/boats/boating.ts'

const hip=.4
// Sets a friend down on the bench of their own seat in the moving coach.
export type Passenger=Pick<ReturnType<typeof friend>,'root'|'ridePose'|'restPose'>&Partial<Pick<ReturnType<typeof friend>,'animate'>>
type Spot={x:number,y:number,z:number,yaw:number,step?:number}
// The minibuses of the home bridges arrive later and share the same `rail` word
// in a pose: over a bridge it means the bus, anywhere else the train.
export const minibus:{seat?:(actor:Passenger,role:number,t:number)=>boolean,pet?:(role:number,index:number)=>Spot|undefined}={}
// Boats arrive later too; whoever sails says so in their own pose.
export const afloat:{seat?:(role:number,boat:Boating,actor:Passenger,t:number)=>void,pet?:(role:number,index:number)=>Spot&{size:number}|undefined}={}
export function seatPassenger(actor:Passenger,role:number,seconds:number,t:number){
 if(minibus.seat?.(actor,role,t)||roadDeck(actor.root.position.x,actor.root.position.z)!==undefined)return
 const p=riderAt(role,railClock()??seconds)
 actor.restPose(t)
 actor.root.position.set(p.x,p.y-hip,p.z);actor.root.rotation.set(0,p.yaw,0)
}
const petSpot=(role:number,index:number)=>minibus.pet?.(role,index)??petAt(role,index,railClock()??0) as Spot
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
  const p=petSpot(role,role%2?fits[i]!:i),r=pet.root
  fitPet(r,sitting);r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.yaw,0)
  pet.move(t+role*1.2+i*.68,p.step??0,dt)
 })
}
export const petSeat=(role:number,index:number)=>({...petSpot(role,index),size:sitting})
export function setDown(root:T.Object3D){const size=own.get(root);if(size!==undefined){root.scale.setScalar(size);own.delete(root)}}
