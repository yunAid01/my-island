import type * as T from 'three'
import {petModel} from './pet-model.ts'
import {contactShade} from './daylight.ts'
import {petParkSlot,type PetVisitor} from '../world/park-pet-play.ts'
import type {WornLook} from '../world/pet-looks.ts'
import {travelPetPose} from '../world/travel-pet-follow.ts'
type Position=ReturnType<typeof travelPetPose>
type Owner={root:T.Object3D,pets:readonly PetVisitor[]}
type Actor={model:ReturnType<typeof petModel>,look:WornLook,pose?:Position}
export function travelPetFollowers(scene:T.Scene,scale:number){
 const actors=new Map<number,Actor>()
 function ensure(v:PetVisitor){
  const slot=petParkSlot(v.role,v.id)
  let actor=actors.get(slot)
  if(!actor){
   const model=petModel(scene,v.id)
   model.root.name='travel-pet-'+v.role+'-'+v.id
   if('mode' in model)model.mode('walk')
   contactShade(model.root,.78)()
   actor={model,look:v.look};model.dress(v.look);actors.set(slot,actor)
  }
  if(actor.look!==v.look){actor.model.dress(v.look);actor.look=v.look}
  return actor
 }
 function hide(active:Set<number>){
  for(const [slot,a] of actors)if(!active.has(slot)){a.model.root.visible=false;a.pose=undefined}
 }
 function walk(owners:readonly Owner[],dt:number,time:number,clear:(x:number,z:number)=>boolean){
  const active=new Set<number>()
  for(const {root:owner,pets} of owners)for(const v of pets){
   const slot=petParkSlot(v.role,v.id)
   if(slot<0||slot>=8||active.has(slot))continue
   active.add(slot)
   const a=ensure(v),r=a.model.root
   if(r.parent!==scene){scene.add(r);a.pose=undefined}
   const q=travelPetPose({x:owner.position.x,z:owner.position.z,yaw:owner.rotation.y},slot%4,dt,clear,a.pose)
   r.visible=true;r.scale.setScalar(scale);r.position.set(q.x,owner.position.y,q.z);r.rotation.set(0,q.yaw,0)
   a.model.move(time+slot*.37,q.distance,Math.max(.001,dt));a.pose=q
  }
  hide(active)
 }
 // Ride as passengers on the existing ferry deck or train cabin mount.
 function aboard(parent:T.Object3D,pets:readonly PetVisitor[],t:number,train=false){
  const active=new Set<number>()
  for(const v of pets){
   const slot=petParkSlot(v.role,v.id)
   if(slot<0||slot>=8||active.has(slot))continue
   active.add(slot)
   const a=ensure(v),r=a.model.root,k=slot%4
   if(r.parent!==parent)parent.add(r)
   r.visible=true;r.scale.setScalar(train ? .32 : scale*.72)
   r.position.set(train?(k%2===0?-1.05:.85):.88+Math.floor(k/2)*.65,train ? .31 : 0,train?.03-Math.floor(k/2)*.9:(k%2===0?-.57:.57))
   r.rotation.set(0,train?0:Math.PI/2,0);a.pose=undefined
   a.model.move(t+slot*.37,0,1/60)
  }
  hide(active)
 }
 return {walk,aboard,clear:()=>hide(new Set())}
}
