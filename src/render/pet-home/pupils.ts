import type * as T from 'three'
import {route} from '../../world/land/footpath.ts'
import type {Floor} from '../../world/park/parade.ts'
import {still,type Act} from '../../world/pet-commands/acts.ts'
import {guestSeats,inBus} from '../../world/island-bus/seats.ts'
import {yardCenter} from '../../world/homes/boksul-yard.ts'
import {hookAt} from '../../world/pet-home/data.ts'
import {lesson,rowPlace} from '../../world/pet-home/lessons.ts'
import {along,doorstep,pathLength} from '../../world/pet-home/roam.ts'
import {besideBus} from '../../world/pet-home/school-road.ts'
import {again,between,board,busDuring,home,hopTime,leave} from '../../world/pet-home/school-run.ts'
import {petStride} from '../../world/pets/pet-looks.ts'
import {onFloor,type Spot} from '../../world/pet-home/spot.ts'
import type {PetRig} from '../pets/pet-model.ts'
import {wearSatchel,type Satchel} from './bag.ts'
import type {schoolBuses} from './outing.ts'
import type {commandStage} from '../pet-commands/stage.ts'

type Point={x:number,z:number}
type Outing=NonNullable<ReturnType<ReturnType<typeof schoolBuses>['tick']>>
type Leg={name:string,from:Point,path:Point[],length:number,start:number,pace:number}
export type Pupil={place:number,index:number,id:string,root:T.Object3D,rig?:PetRig}
const {sin,PI}=Math
/** One family on its way to the kindergarten and back. */
export type Trip=Outing&{count:number}
export function pupils(stage:ReturnType<typeof commandStage>,role:number){
 const legs=new Map<number,Leg>(),bags=new Map<number,Satchel>()
 const hook=(s:Spot,i:number)=>onFloor(s,hookAt(i).x+.78,hookAt(i).z)
 function wear(p:Pupil,on:boolean){
  const bag=bags.get(p.place)
  if(on&&!bag&&p.rig)bags.set(p.place,p.id==='siru'?wearSatchel(p.rig,1.25,.62):wearSatchel(p.rig))
  if(!on&&bag){bag.remove();bags.delete(p.place)}
 }
 /** What one pet does now: an act on foot, a seat in the bus, or nothing while it is free to play. */
 function plan(p:Pupil,o:Trip,s:Spot,floor:Floor,k:number):{act?:(pos:Point,settled:number)=>Act,seat?:number}|undefined{
  const {e,run,coach:{road}}=o,i=p.index,slot=role*petStride+p.place,wait=i*between
  const there=leave+run.out.time,back=again+run.back.time
  const seatIn=[board+wait,again-7+wait] as const,seatOut=[there+.9+wait,back+.9+wait] as const
  const door=(way:1|-1)=>besideBus(road,way,0,1.2),queue=(way:1|-1)=>besideBus(road,way,-.9-i*.95,-.1)
  const walk=(name:string,start:number,from:Point,stops:readonly Point[],end?:number):Leg=>{
   let l=legs.get(p.place)
   if(l?.name!==name+k){
    const here=stage.where(slot)??(p.root.visible?p.root.position:undefined),origin=here&&Math.hypot(here.x-from.x,here.z-from.z)<(name==='hook'?26:16)?{x:here.x,z:here.z}:from
    const path:Point[]=[];let last=origin
    const way=(a:Point,b:Point)=>route(a,b,(x,z)=>floor(x,z)!==null,.35),step=doorstep(s)
    // From the cushions or the bowl it is out by the door first.
    for(const q of stops){const direct=way(last,q);path.push(...direct.length?direct:Math.hypot(last.x-s.x,last.z-s.z)<4?[step,...way(step,q),q]:[q]);last=q}
    const length=pathLength(origin,path)
    l={name:name+k,from:origin,path,length,start,pace:Math.max(2.6,Math.min(6.2,length/Math.max(2,(end??start+length/3.6)-start)))}
    legs.set(p.place,l)
   }
   return l
  }
  const go=(l:Leg,yaw:number,after?:(pos:Point,settled:number)=>Act)=>({act:(pos:Point,settled:number):Act=>{
   const gone=(e-l.start)*l.pace,act:Act={...pos,yaw,run:false,roll:0,hop:0,speed:l.pace+1.8}
   if(gone<0)return {...act,pose:still(.2,.1)}
   if(gone<l.length)return {...act,...along(l.from,l.path,gone),run:true,hop:.11*Math.max(0,sin((e*2.3+i*.4)*2*PI))}
   return after?.(pos,settled)??{...act,...l.path.at(-1)??l.from,pose:still(.25+.1*sin(e*5+i),.2,{hop:.07*Math.abs(sin(e*4+i*1.3)),nod:.05*sin(e*3+i)})}
  }})
  if(e<0||e>back+60)return undefined
  if(e<7){wear(p,false);const h=hook(s,i);return go(walk('hook',.3+i*.25,h,[h],5.2),s.angle-PI/2)}
  if(e<seatIn[0]){
   wear(p,true)
   const q=queue(-1);return go(walk('stop',7+i*.35,hook(s,i),[q],board-1.6),q.yaw)
  }
  if(e<seatOut[0]){wear(p,true);return {seat:Math.min(1,(e-seatIn[0])/hopTime)}}
  if(e<seatOut[0]+hopTime)return {seat:1-(e-seatOut[0])/hopTime}
  if(e<home+i*.3){
   wear(p,true)
   // Class begins when the last one is through the gate.
   const begin=there+7+o.count*between,long=home-begin,first=lesson(0,long,i,o.count,0)
   return go(walk('class',seatOut[0]+hopTime,door(1),[{x:yardCenter.x,z:door(1).z-1.4},{x:yardCenter.x,z:yardCenter.z+3},{x:first.x,z:first.z}],begin-.6),0,(_,settled)=>lesson(e-begin,long,i,o.count,settled))
  }
  if(e<seatIn[1]){const q=queue(1);return go(walk('line',home+i*.3,rowPlace(i,o.count),[{x:yardCenter.x,z:yardCenter.z+3},{x:yardCenter.x,z:q.z-1.3},q],again-8),q.yaw+PI/2)}
  if(e<seatOut[1]){wear(p,true);return {seat:Math.min(1,(e-seatIn[1])/hopTime)}}
  if(e<seatOut[1]+hopTime)return {seat:1-(e-seatOut[1])/hopTime}
  const l=walk('home',seatOut[1]+hopTime,door(-1),[hook(s,i)])
  if(e<l.start+l.length/l.pace+.9){wear(p,true);return go(l,s.angle-PI/2)}
  wear(p,false);return undefined
 }
 /** Hopping in at the door, sitting, and hopping out again. */
 function sit(p:Pupil,o:Trip,seat:number,out:T.Vector3){
  const {place,road}=o.coach,q=inBus(place,guestSeats[p.index]!,p.id==='siru'?.66:.735),d=besideBus(road,busDuring(o.run.out,o.run.back,o.e).way,0,1.2),u=seat*seat*(3-2*seat)
  out.set(d.x+(q.x-d.x)*u,d.y+(q.y-d.y)*u+.95*sin(PI*u),d.z+(q.z-d.z)*u)
  return u>.5?place.yaw:Math.atan2(place.x-d.x,place.z-d.z)
 }
 function clear(){legs.clear();for(const b of bags.values())b.remove();bags.clear()}
 /** Taken along by its owner half way: the satchel goes back on its hook. */
 const drop=(place:number)=>{bags.get(place)?.remove();bags.delete(place);legs.delete(place)}
 return {plan,sit,clear,drop,wearing:(index:number,list:readonly Pupil[])=>list.some(p=>p.index===index&&bags.has(p.place))}
}
