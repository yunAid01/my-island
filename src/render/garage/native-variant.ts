import * as T from 'three'
import {landVariants,type LandVariant} from '../../world/vehicles/local-transport.ts'
import {previewVehicle} from '../../world/garage-preview/catalog.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {kingDragon} from '../monsters/king-dragon.ts'
import {giantTeddy} from './preview-teddy.ts'
import type {NativeMountPose} from '../vehicles/land-rider.ts'
export type NativeRig=NativeMountPose&{root:T.Group,move:(t:number,distance:number,steer:number,air?:number)=>void,hover?:()=>number}
/** 왕용용이 with its rider. The flight itself is the way of the whole actor; here it only breathes in the air. */
export function flyingDragon():NativeRig{
 const dragon=kingDragon(),root=new T.Group();root.name='native-flying-dragon';root.add(dragon.root)
 let lift=0
 return {root,get seat(){return dragon.seat+lift},hover:()=>lift,move(t,d,steer,air=0){
  lift=air*.16*Math.sin(t*2.1)
  dragon.move(t,d,steer,air);dragon.root.position.y=lift
 }}
}
export function nativeVariant(id:LandVariant):NativeRig{
 if(id==='king-dragon')return flyingDragon()
 if(id==='king-bear'){
  const bear=giantTeddy(previewVehicle(id)!,true),root=new T.Group();root.name='native-shoulder-bear';root.add(bear.root);bear.root.position.z=.04
  return {root,get seat(){return bear.seat},seatZ:bear.seatZ+.04,riderScale:.60,
   contacts:(side,hand,foot)=>{hand.set(side*.30,.20,.10);foot.set(side*.36,-.22,.12)},
   move(t,d,steer){bear.move(t,d,steer,true)}}
 }
 const kind=landVariants[id]
 return landVehicle(kind,id)
}
