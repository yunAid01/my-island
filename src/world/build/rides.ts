import type {WorkSeat} from './works.ts'
import {isMore,moreParts,moreRides,type MorePart,type MoreRide} from './rides-more.ts'

// Builds whose seats move. Everybody works out the same place from the shared
// clock, so friends on a ride need nothing new on the wire.
export type RideId='wheel'|'round'|'seesaw'|'bounce'|MoreRide
export type RidePose={u:number,v:number,y:number,turn:number,rx:number,rz:number,size?:number,tall?:number}
export const wheelShape={r:3.3,axle:6.35,cars:6,hang:2.55,seat:.42,half:.95,pace:.24} as const
export const roundShape={r:1.85,deck:.34,floor:2.75,saddle:.98,horses:4,pace:.55,roof:3.75} as const
export const seesawShape={half:1.75,pivot:.92,tilt:.23,pace:2.1} as const
export const bounceShape={r:2.1,mat:.62,gap:.78,high:.95,beat:1.15} as const
export const millShape={hub:5.75,out:1.72,sail:2.75,pace:.45} as const
const tau=Math.PI*2,still={rx:0,rz:0}
// How far a resting body's feet lie under the seat it sits on.
const sits=.4
export const wheelTurn=(t:number)=>t*wheelShape.pace%tau
export const roundTurn=(t:number)=>t*roundShape.pace%tau
export const millTurn=(t:number)=>t*millShape.pace%tau
export const seesawTilt=(t:number,ridden:number)=>seesawShape.tilt*(1-ridden+ridden*Math.cos(t*seesawShape.pace))
export function carAt(i:number,t:number){const {r,axle,cars}=wheelShape,a=wheelTurn(t)+i*tau/cars;return {u:r*Math.sin(a),y:axle-r*Math.cos(a)}}
export function horseAt(i:number,t:number){
 const {r,horses,saddle}=roundShape,a=roundTurn(t)+i*tau/horses
 return {u:r*Math.sin(a),v:r*Math.cos(a),y:saddle+.13*Math.sin(t*2.2+i*Math.PI*.75),turn:a*180/Math.PI+90}
}
export const hop=(i:number,t:number)=>{const p=(t/bounceShape.beat+i*.5)%1;return {y:4*p*(1-p)*bounceShape.high,p,n:Math.floor(t/bounceShape.beat+i*.5)}}
// Where a rider's feet are, in the build's own frame, from its lowest ground.
export function ridePose(id:RideId,i:number,t:number,ridden=1):RidePose{
 if(isMore(id))return moreRides[id].pose(i,t,ridden)
 if(id==='wheel'){const c=carAt(i,t),{hang,seat}=wheelShape;return {u:c.u,v:0,y:c.y-hang+seat-sits,turn:0,...still}}
 if(id==='round'){const h=horseAt(i,t);return {...h,y:h.y+.42-sits,...still}}
 if(id==='seesaw'){
  const side=i?1:-1,a=seesawTilt(t,ridden),{half,pivot}=seesawShape
  return {u:side*half*Math.cos(a),v:0,y:pivot+side*half*Math.sin(a)+.1-sits,turn:-side*90,rx:side*a,rz:0}
 }
 const h=hop(i,t)
 // Every fourth jump is a full turn in the air.
 return {u:(i?1:-1)*bounceShape.gap,v:0,y:bounceShape.mat+h.y,turn:h.n%4===3?360*h.p:0,...still}
}
// The parts themselves, in the same frame.
export type PartId='wheel'|'car'|'round'|'horse'|'plank'|'sails'|MorePart
export function partAt(id:PartId,i:number,t:number,ridden:number):RidePose{
 const at=(o:Partial<RidePose>):RidePose=>({u:0,v:0,y:0,turn:0,rx:0,rz:0,...o})
 if(id==='wheel')return at({y:wheelShape.axle,rz:wheelTurn(t)})
 if(id==='car')return at({...carAt(i,t),rz:.035*Math.sin(t*1.3+i*2)})
 if(id==='round')return at({turn:roundTurn(t)*180/Math.PI})
 if(id==='horse')return at(horseAt(i,t))
 if(id==='plank')return at({y:seesawShape.pivot,rz:seesawTilt(t,ridden)})
 if(id==='sails')return at({y:millShape.hub,v:millShape.out,rz:-millTurn(t)})
 return at(moreParts[id](i,t,ridden))
}
export const rideSeats=(id:RideId,n:number,label:string):WorkSeat[]=>Array.from({length:n},(_,i)=>{const p=ridePose(id,i,0,0);return {u:p.u,v:p.v,y:p.y,turn:p.turn,label,ride:id,i}})
