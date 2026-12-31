import type {LandVariant} from '../../world/vehicles/local-transport.ts'
import {MathUtils,type Object3D} from 'three'
import {wrapHeading} from '../../world/land/stride.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import type {friend} from '../people/friends.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {flyingDragon,nativeVariant,type NativeRig} from '../garage/native-variant.ts'
import {airOf} from '../../world/vehicles/dragon-flight.ts'
import {petsStay} from '../../world/pets/ground-wait.ts'

type Model=NativeRig

function settle({userData,position}:Object3D){
 if(userData.hover===undefined)return
 userData.bank=userData.hover=userData.drop=undefined;petsStay(position,false)
}

// Build only what this player uses. The root carries the network position and
// heading, while steering, the wheels and the rider all share one local frame.
export function mount(actor:ReturnType<typeof friend>){
 const cache=new Map<string,Model>()
 let active:Model|undefined,heading=0,clock=0,steering=0
 return (kind:Vehicle|undefined,t:number,distance:number,variant?:LandVariant,over=0)=>{
  if(!kind||!actor.root.visible){
   if(active)active.root.visible=false
   active=undefined;settle(actor.root)
   return
  }
  const key=variant??kind
  let model=cache.get(key)
  if(!model){
   model=variant?nativeVariant(variant):kind==='dragon'?flyingDragon():landVehicle(kind)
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
  const air=airOf(over)
  model.move(t,distance,steering,air)
  if(air>0){
   const {userData}=actor.root
   // Lean into the turn, and tell the shadow and the passengers how the dragon hangs.
   userData.bank=-.3*steering*air;userData.hover=model.hover?.()??0;userData.drop=over
   petsStay(actor.root.position,true)
  }else settle(actor.root)
  actor.landPose(kind,model,t,steering)
 }
}
