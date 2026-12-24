import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {petModel} from './pet-model.ts'
import {contactShade} from './daylight.ts'
import {petParkSite,petParkLane,petParkPose,petParkSlot,seesawTilt,type PetVisitor} from '../world/park-pet-play.ts'
import type {PetLook} from '../world/pet-looks.ts'

const mint=0x91d8b6,coral=0xf38f74,cream=0xffebbc,teal=0x388e85,amber=0xe9b75f
export function parkPetPlay(scene:T.Scene){
 const {x,z,halfWidth:w,halfDepth:d}=petParkSite
 const root=group(scene,x,0,z)
 root.name='pet-park'
 const props=group(root)
 box(props,0xb4dd83,0,-.017,0,w*2,.15,d*2)
 // Low fence exposes the play area to visitors but encloses every pet.
 for(const side of [-1,1]){
  for(let j=0;j<=12;j++){
   const px=-w+j*2*w/12
   box(props,teal,px,.45,side*d,.11,.95,.11)
   oval(props,amber,px,.96,side*d,.105)
  }
  for(const yy of [.31,.67])box(props,cream,0,yy,side*d,w*2,.11,.11)
  for(let j=1;j<7;j++)box(props,teal,side*w,.45,-d+j*2*d/7,.11,.95,.11)
  for(const yy of [.31,.67])box(props,cream,side*w,yy,0,.11,.11,d*2)
 }
 // Paw print and welcoming arch; sign doubles as visible entrance landmark.
 for(const side of [-1,1])box(props,coral,side*1.3,.85,d,.16,1.7,.16)
 box(props,teal,0,1.75,d,2.9,.48,.22)
 oval(props,cream,0,1.73,d+.14,.27,.19,.045)
 for(const i of [-1,0,1])oval(props,cream,i*.18,1.98-.045*Math.abs(i),d+.14,.07,.08,.045)
 const seesaws=new Map<number,T.Group>(),balls=new Map<number,T.Mesh>()
 for(const slot of [0,1,2,3,4,5,6,7]){
  const lane=petParkLane(slot),set=group(props,lane.x,.04,lane.z)
  box(set,slot<4?0xf9d991:0xf7b6a4,0,.018,0,2.85,.03,2.85)
  if(lane.kind==='slide'){
   // Two gently tapered ramps from opposite sides to a common deck.
   box(set,teal,0,.45,-.55,.77,.10,1.35).rotation.x=-.68
   box(set,coral,0,.45,.55,.83,.105,1.35).rotation.x=.68
   box(set,cream,0,.76,0,.88,.12,.28)
   for(const side of [-1,1]){
    box(set,cream,side*.45,.36,0,.11,.75,.32)
    box(set,cream,side*.44,.52,.55,.07,.12,1.36).rotation.x=.68
   }
  }else if(lane.kind==='seesaw'){
   shape(set,new T.CylinderGeometry(.20,.38,.32,8),amber,0,.15,0)
   const pivot=group(root,lane.x,.35,lane.z)
   box(pivot,teal,0,0,0,.80,.13,1.95)
   for(const side of [-1,1])box(pivot,coral,0,.075,side*.77,.82,.10,.34)
   batch(pivot);seesaws.set(slot,pivot)
  }else if(lane.kind==='ring'){
   shape(set,new T.TorusGeometry(.65,.10,8,28),coral,0,.81,0)
   for(const side of [-1,1])box(set,teal,side*.64,.30,0,.11,.63,.16)
  }else{
   balls.set(slot,oval(root,coral,lane.x,.26,lane.z,.27))
   const disk=shape(set,new T.RingGeometry(.49,.58,24),teal,0,.04,0);disk.rotation.x=-Math.PI/2
  }
 }
 batch(props)
 const actors=new Map<number,{model:ReturnType<typeof petModel>,look:PetLook,shade:(y?:number)=>void,feet:T.Group}>()
 function ensure(v:PetVisitor,slot:number){
  let a=actors.get(slot)
  if(!a){
   const model=petModel(scene,v.id)
   model.root.name='park-pet-'+v.role+'-'+v.id
   root.add(model.root);model.root.scale.setScalar(.54)
   if('mode' in model)model.mode('walk')
   model.dress(v.look)
   const feet=group(root),shade=contactShade(feet,.61)
   a={model,look:v.look,shade,feet};actors.set(slot,a)
  }
  if(a.look!==v.look){a.model.dress(v.look);a.look=v.look}
  return a
 }
 let last=-1
 function tick(t:number,dt:number,near:boolean,visitors:readonly PetVisitor[]){
  const active=new Set<number>()
  if(near)for(const v of visitors){
   const slot=petParkSlot(v.role,v.id)
   if(slot<0||slot>=8||active.has(slot))continue
   active.add(slot)
   const a=ensure(v,slot),p=petParkPose(slot,t),r=a.model.root
   const step=last<0||dt>.3||!r.visible?0:Math.min(4.5*dt,Math.hypot(p.x-r.position.x,p.z-r.position.z))
   r.visible=true;a.feet.visible=true
   r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.yaw,0)
   a.model.move(t+slot*.31,step,Math.max(.001,dt))
   a.feet.position.set(p.x,0,p.z);a.shade(p.y)
  }
  for(const [slot,a] of actors)if(!active.has(slot)){a.model.root.visible=false;a.feet.visible=false}
  if(near){
   for(const [slot,pivot] of seesaws)pivot.rotation.x=seesawTilt(t,slot)
   for(const [slot,ball] of balls){
    const lane=petParkLane(slot)
    ball.position.set(lane.x+.22*Math.sin(t*1.4),.32+.05*Math.abs(Math.sin(t*2.8)),lane.z+.18*Math.cos(t*1.4))
    ball.rotation.x=t
   }
  }
  last=near?t:-1
 }
 return {root,tick}
}
