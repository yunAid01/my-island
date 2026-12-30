import type {LandVariant} from '../../world/vehicles/local-transport.ts'
import {MathUtils} from 'three'
import {wrapHeading} from '../../world/land/stride.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import type {friend} from '../people/friends.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {kingDragon} from '../monsters/king-dragon.ts'
import {nativeVariant,type NativeRig} from '../garage/native-variant.ts'

type Model=NativeRig

// Build only what this player uses. The root carries the network position and
// heading, while steering, the wheels and the rider all share one local frame.
export function mount(actor:ReturnType<typeof friend>){
 const cache=new Map<string,Model>()
 let active:Model|undefined,heading=0,clock=0,steering=0
 return (kind:Vehicle|undefined,t:number,distance:number,variant?:LandVariant)=>{
  if(!kind||!actor.root.visible){
   if(active)active.root.visible=false
   active=undefined
   return
  }
  const key=variant??kind
  let model=cache.get(key)
  if(!model){
   model=variant?nativeVariant(variant):kind==='dragon'?kingDragon():landVehicle(kind)
   actor.root.add(model.root)
   cache.set(key,model)
  }
  const dt=t-clock,yaw=actor.root.rotation.y
  if(model!==active||dt<=0||dt>.25){
   if(active)active.root.visible=false
   active=model
   model.root.visible=true
   steering=0
  }else{
   const rate=wrapHeading(yaw-heading)/dt
   steering=MathUtils.damp(steering,MathUtils.clamp(rate/4,-1,1),12,dt)
  }
  clock=t;heading=yaw
  model.move(t,distance,steering)
  actor.landPose(kind,model,t,steering)
 }
}
