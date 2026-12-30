import {gateAhead} from '../island-bus/crossing.ts'
import {laneAt,roadPoint,tripLength,type Place,type Way} from '../island-bus/lane.ts'
import {arrived,newTrip,paceAt,pull,village} from '../island-bus/trip.ts'
import {dice} from '../pet-commands/idle-plan.ts'
import type {SchoolRoad} from './school-road.ts'

// The timetable of the school bus. Each home has a turn of its own, so that one
// family has left the yard of the kindergarten before the next one drives in.
export const cycle=400,shift=80
/** Seconds of a run: the first pet hops in, the bus leaves, class is over, the bus leaves again. */
export const board=16.5,leave=23,home=112,again=127,hopTime=.75,between=1.05
/** The run whose turn it is, and the seconds since it began. */
export function runAt(role:number,seconds:number){
 const k=Math.floor((seconds-role*shift)/cycle),start=role*shift+k*cycle
 return {k,start,u:seconds-start}
}
/** Not every day is a school day, but the first one after they are let loose always is. */
export const schoolDay=(role:number,k:number,since:number)=>{
 const start=role*shift+k*cycle
 return start>=since&&(start-cycle<since||dice(k*4+role+0x3c1)()<.75)
}
export type Drive={at:(seconds:number)=>number,time:number}
const step=.1
/** The whole drive worked out ahead, stops at the level crossing included. */
export function driveFrom(i:number,r:SchoolRoad,way:Way,clock:number):Drive{
 const trip=newTrip(0),rows=[0],total=tripLength(r.length)
 while(!arrived(r,trip)&&rows.length<2400){
  const clear=gateAhead(i,r,way,trip,clock+rows.length*step),s=laneAt(r,way,trip.d).s
  const lawn=way>0?Math.sqrt(village*village+10*Math.max(0,r.island-s)):s>r.island?village*.7:Infinity
  for(let n=0;n<4;n++){
   trip.v=Math.min(trip.v+pull*.6*step/4,paceAt(r,way,trip.d),lawn,Math.sqrt(8*Math.max(0,clear)))
   trip.d=Math.min(total,trip.d+trip.v*step/4)
  }
  rows.push(trip.d)
 }
 return {time:(rows.length-1)*step,at(t){const f=Math.max(0,Math.min(rows.length-1.001,t/step)),n=Math.floor(f);return rows[n]!+(rows[n+1]!-rows[n]!)*(f-n)}}
}
/** The bus after `d` metres, both axles on the ground. */
export function busOn(r:SchoolRoad,way:Way,d:number):Place{
 const total=tripLength(r.length),at=(k:number)=>{const q=laneAt(r,way,Math.max(0,Math.min(total,k)));return roadPoint(r,q.s,q.l)}
 const p=at(d),a=at(d-1),c=at(d+1),e=at(d-.6),f=at(d+.6)
 return {...p,y:(a.y+c.y)/2,yaw:Math.atan2(f.x-e.x,f.z-e.z),pitch:-Math.atan2(c.y-a.y,Math.hypot(c.x-a.x,c.z-a.z))}
}
/** Where the bus is during a run. `way` is the direction it is going, or will go next. */
export function busDuring(out:Drive,back:Drive,e:number):{way:Way,d:number,driving:boolean}{
 if(e<leave)return {way:-1,d:0,driving:false}
 if(e<leave+out.time)return {way:-1,d:out.at(e-leave),driving:true}
 if(e<again)return {way:1,d:0,driving:false}
 if(e<again+back.time)return {way:1,d:back.at(e-again),driving:true}
 return {way:-1,d:0,driving:false}
}
