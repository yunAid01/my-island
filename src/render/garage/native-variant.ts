import * as T from 'three'
import {landVariants,type LandVariant} from '../../world/vehicles/local-transport.ts'
import {previewVehicle} from '../../world/garage-preview/catalog.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {kingDragon} from '../monsters/king-dragon.ts'
import {giantTeddy} from './preview-teddy.ts'
import type {NativeMountPose} from '../vehicles/land-rider.ts'
export type NativeRig=NativeMountPose&{root:T.Group,move:(t:number,distance:number,steer:number)=>void}
export function nativeVariant(id:LandVariant):NativeRig{
 if(id==='king-dragon'){
  const dragon=kingDragon(),root=new T.Group();root.name='native-flying-dragon';root.add(dragon.root)
  let lift=0,last=0
  return {root,get seat(){return dragon.seat+lift},move(t,d,steer){
   const dt=Math.min(.1,Math.max(.001,t-last));last=t
   // A ground-restricted gentle flight. Existing terrain and clearance path
   // stay authoritative; the real mount and actor move up/down together.
   const flying=d/dt>.1,target=flying?.9+.075*Math.sin(t*4.2):0
   lift=T.MathUtils.damp(lift,target,flying?4:6,dt);if(!flying&&lift<.002)lift=0
   dragon.move(t,d,steer,Math.min(1,lift/.65));dragon.root.position.y=lift
  }}
 }
 if(id==='king-bear'){
  const bear=giantTeddy(previewVehicle(id)!,true),root=new T.Group();root.name='native-shoulder-bear';root.add(bear.root);bear.root.position.z=.04
  return {root,get seat(){return bear.seat},seatZ:bear.seatZ+.04,riderScale:.60,
   contacts:(side,hand,foot)=>{hand.set(side*.30,.20,.10);foot.set(side*.36,-.22,.12)},
   move(t,d,steer){bear.move(t,d,steer,true)}}
 }
 const kind=landVariants[id]
 return landVehicle(kind,id)
}
