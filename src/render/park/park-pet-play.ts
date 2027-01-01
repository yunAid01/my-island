import * as T from 'three'
import {batch,group} from '../pets/toys.ts'
import {paint} from './island/paint.ts'
import {petGarden,playMat,slide,seesawBase,seesawDeck,hoop,ballTrack,playBall} from './park-pet-garden.ts'
import {showPetCharm} from '../pets/pet-charm.ts'
import {petModel} from '../pets/pet-model.ts'
import {parkPeople} from './park-scale.ts'
import {contactShade} from '../sky/daylight.ts'
import {allocateParkPets,petParkSite,petParkLane,petParkPose,petParkSlot,seesawTilt,type PetVisitor} from '../../world/park/park-pet-play.ts'
import type {WornLook} from '../../world/pets/pet-looks.ts'

export function parkPetPlay(scene:T.Scene){
 const {x,z}=petParkSite
 const root=group(scene,x,0,z)
 root.name='pet-park'
 petGarden(root)
 const props=new T.Group()
 const seesaws=new Map<number,T.Group>(),balls=new Map<number,T.Group>()
 for(const slot of [0,1,2,3,4,5,6,7]){
  const lane=petParkLane(slot),set=group(props,lane.x,0,lane.z)
  playMat(set,slot)
  if(lane.kind==='slide')slide(set,slot)
  else if(lane.kind==='seesaw'){
   seesawBase(set,slot)
   const pivot=group(root,lane.x,.35,lane.z)
   seesawDeck(pivot,slot)
   batch(pivot);seesaws.set(slot,pivot)
  }else if(lane.kind==='ring')hoop(set,slot)
  else{
   ballTrack(set,slot)
   balls.set(slot,playBall(root,lane.x,lane.z,slot))
  }
 }
 root.add(paint(props,'pet-park-playground'))
 const actors=new Map<string,{model:ReturnType<typeof petModel>,look:WornLook,shade:(y?:number)=>void,feet:T.Group}>()
 function ensure(v:PetVisitor,slot:number){
  const seat=slot+v.id
  let a=actors.get(seat)
  if(!a){
   const model=petModel(scene,v.id)
   model.root.name='park-pet-'+v.role+'-'+v.id
   root.add(model.root);model.root.scale.setScalar(.54*parkPeople)
   if('mode' in model)model.mode('walk')
   model.dress(v.look)
   const feet=group(root),shade=contactShade(feet,.61)
   a={model,look:v.look,shade,feet};actors.set(seat,a)
  }
  a.model.root.name='park-pet-'+v.role+'-'+v.id
  if(a.look!==v.look){a.model.dress(v.look);a.look=v.look}
  showPetCharm(a.model.root,v.jewel);a.model.trail(v.trail??-1)
  return a
 }
 let last=-1
 function tick(t:number,dt:number,near:boolean,visitors:readonly PetVisitor[]){
  const active=new Set<number>(),shown=new Set<string>()
  if(near)for(const v of allocateParkPets(visitors,t).playing){
   const slot=petParkSlot(v.role,v.id)
   if(slot<0||slot>=8||active.has(slot))continue
   active.add(slot);shown.add(slot+v.id)
   const a=ensure(v,slot),p=petParkPose(slot,t),r=a.model.root
   const step=last<0||dt>.3||!r.visible?0:Math.min(4.5*dt,Math.hypot(p.x-r.position.x,p.z-r.position.z))
   r.visible=true;a.feet.visible=true
   r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.yaw,0)
   a.model.move(t+slot*.31,step,Math.max(.001,dt))
   a.feet.position.set(p.x,0,p.z);a.shade(p.y)
  }
  for(const [slot,a] of actors)if(!shown.has(slot)){a.model.root.visible=false;a.feet.visible=false}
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
