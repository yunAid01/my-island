import type * as T from 'three'
import {petModel,type PetRig} from '../pets/pet-model.ts'
import type {DragonAction} from '../plaza/plaza-dragon.ts'
import {showPetCharm} from '../pets/pet-charm.ts'
import {contactShade} from '../sky/daylight.ts'
import {travelPetSlot,type TravelPetVisitor} from '../../world/pets/travel-pet-visitors.ts'
import {siruModel} from '../residents/visual/siru.ts'
import {petStride,type WornLook} from '../../world/pets/pet-looks.ts'
import {seatLimit} from '../../world/homes/house-lots.ts'
import type {DanceStep} from '../../world/quests/dance.ts'
import {aboardNow} from '../../world/expedition/raft.ts'
import {petPlace} from '../../world/expedition/raft-riders.ts'
import {travelPetPose} from '../../world/pets/travel-pet-follow.ts'
type Position=ReturnType<typeof travelPetPose>
type Seat={x:number,y:number,z:number,yaw:number,size:number,step?:number}
type Owner={root:T.Object3D,pets:readonly TravelPetVisitor[],seat?:(index:number,place:number)=>Seat}
export type CompanionModel={root:T.Group,dress:(look:WornLook)=>void,move:(t:number,distance:number,dt:number,dance?:DanceStep)=>void,trail?:(n:number)=>void,react?:(action:DragonAction)=>void,rig?:PetRig}
/** Seats and the line behind an owner are filled by who came along; 시루 keeps the last one. */
const rank=(pets:readonly TravelPetVisitor[],v:TravelPetVisitor)=>v.id==='siru'?4:pets.filter(p=>p.role===v.role&&p.id!=='siru').indexOf(v)
type Actor={model:CompanionModel,look:WornLook,pose?:Position}
export function companionModel(scene:T.Scene,id:TravelPetVisitor['id']):CompanionModel{
 if(id!=='siru'){const model=petModel(scene,id);if('mode' in model)model.mode('walk');return model}
 const dog=siruModel(scene)
 return {root:dog.root,rig:dog.rig,dress:dog.dress,move:(t,distance,dt)=>dog.tick(t,Math.min(1,distance/Math.max(.001,dt)/4))}
}
export function travelPetFollowers(scene:T.Scene,scale:number){
 const actors=new Map<number,Actor>()
 function ensure(v:TravelPetVisitor){
  const slot=travelPetSlot(v.role,v.id)
  let actor=actors.get(slot)
  if(!actor){
   const model=companionModel(scene,v.id)
   model.root.name='travel-pet-'+v.role+'-'+v.id
   contactShade(model.root,.78)()
   actor={model,look:v.look};model.dress(v.look);actors.set(slot,actor)
  }
  if(actor.look!==v.look){actor.model.dress(v.look);actor.look=v.look}
  if(v.id!=='siru'){showPetCharm(actor.model.root,v.jewel);actor.model.trail?.(v.trail??-1)}
  return actor
 }
 function hide(active:Set<number>){
  for(const [slot,a] of actors)if(!active.has(slot)){a.model.root.visible=false;a.pose=undefined}
 }
 function walk(owners:readonly Owner[],dt:number,time:number,clear:(x:number,z:number)=>boolean,floor?:(x:number,z:number)=>number|null,wait:(p:T.Vector3)=>{x:number,y:number,z:number}=p=>p){
  const active=new Set<number>()
  for(const {root:owner,pets,seat} of owners)for(const v of pets){
   const slot=travelPetSlot(v.role,v.id),k=rank(pets,v)
   if(slot<0||slot>=petStride*seatLimit()||active.has(slot))continue
   active.add(slot)
   const a=ensure(v),r=a.model.root
   if(r.parent!==scene){scene.add(r);a.pose=undefined}
   const raft=seat?undefined:aboardNow(owner.position)
   if(seat||raft){
    const q:Seat=raft?petPlace(raft,v.role,k):seat!(Math.min(3,k),k);r.visible=true;r.scale.setScalar(scale*q.size);r.position.set(q.x,q.y,q.z);r.rotation.set(0,q.yaw,0)
    a.model.move(time+slot*.37,q.step??0,Math.max(.001,dt));a.pose=undefined
    continue
   }
   const at=wait(owner.position),q=travelPetPose({x:at.x,z:at.z,yaw:owner.rotation.y},k,dt,clear,a.pose)
   r.visible=true;r.scale.setScalar(scale);r.position.set(q.x,floor?.(q.x,q.z)??at.y,q.z);r.rotation.set(0,q.yaw,0)
   if(!r.userData.commanded)a.model.move(time+slot*.37,q.distance,Math.max(.001,dt))
   a.pose=q
  }
  hide(active)
 }
 // Ride as passengers on the existing ferry deck or train cabin mount.
 function aboard(parent:T.Object3D,pets:readonly TravelPetVisitor[],t:number,seat:boolean|'rail'=false,moved=0){
  const train=seat===true
  const active=new Set<number>()
  for(const v of pets){
   const slot=travelPetSlot(v.role,v.id)
   if(slot<0||slot>=petStride*seatLimit()||active.has(slot))continue
   active.add(slot)
   const a=ensure(v),r=a.model.root,k=rank(pets,v)
   if(r.parent!==parent)parent.add(r)
   r.visible=true;r.scale.setScalar(train ? .32 : scale*.72)
   // Along a ship's rail they stand in one row, looking out like their friend.
   if(seat==='rail'){r.position.set(.62+k*.5,0,.06);r.rotation.set(0,Math.PI,0);a.pose=undefined;a.model.move(t+slot*.37,0,1/60);continue}
   r.position.set(train?(k%2===0?-1.05:.85):.88+Math.floor(k/2)*.65,train ? .31 : 0,train?.03-Math.floor(k/2)*.9:(k%2===0?-.57:.57))
   r.rotation.set(0,train?0:Math.PI/2,0);a.pose=undefined
   a.model.move(t+slot*.37,moved,1/60)
  }
  hide(active)
 }
 return {walk,aboard,animate:(slot:number,t:number,distance:number,dt:number)=>actors.get(slot)?.model.move(t,distance,dt),pet:(slot:number)=>actors.get(slot)?.model.root,model:(slot:number)=>actors.get(slot)?.model,clear:()=>hide(new Set()),detach:()=>{hide(new Set());for(const a of actors.values())a.model.root.removeFromParent()}}
}
