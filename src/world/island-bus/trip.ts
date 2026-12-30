import {tripLength,turnFrom,type Way} from './lane.ts'
import type {Road} from './road.ts'
import {standAt} from './bay.ts'

// How a trip feels: doors, a gentle pull, an even pace, slow among the houses,
// over the rails, and slower still round the turn.
export const doors=1.7,cruise=13,village=7.5,open=12,rails=4.5,pull=4.6,brake=5.2,corner=2.7
export type Trip={d:number,v:number,wait:number}
export const newTrip=(wait=doors):Trip=>({d:0,v:0,wait})
export const arrived=(r:Road,t:Trip)=>t.d>=tripLength(r.length)-.01
const bend=({pace}:Road,s:number)=>{const k=Math.floor(s),a=pace[k]??cruise;return a+((pace[k+1]??a)-a)*(s-k)}
// The pace allowed at a place so that the brakes still reach the next limit.
export function paceAt(r:Road,way:Way,d:number){
 const total=tripLength(r.length),last=turnFrom(r.length),ashore=way>0?r.bridge-standAt:r.length-standAt-r.bridge
 const stop=Math.sqrt(2*2.6*Math.max(0,total-d))+.12
 const town=r.bridge>r.length?open:way>0?(d<ashore?village:cruise):Math.sqrt(village*village+2*brake*Math.max(0,ashore-d))
 const over=(way>0?r.gate:r.length-r.gate)-standAt-3-d,boards=over>-6?Math.sqrt(rails*rails+2*brake*Math.max(0,over)):cruise
 return Math.min(cruise,bend(r,way>0?standAt+d:r.length-standAt-d),town,boards,stop,d<last?Math.sqrt(corner*corner+2*brake*(last-d)):corner)
}
// `clear` is the free road ahead in metres: a bus never drives into anybody.
export function drive(r:Road,way:Way,t:Trip,seconds:number,clear=Infinity):Trip{
 let {d,v,wait}=t,left=Math.min(1,Math.max(0,seconds))
 if(wait>0){const w=Math.min(wait,left);wait-=w;left-=w}
 while(left>1e-6){
  const h=Math.min(1/60,left);left-=h
  v=Math.min(v+pull*h,paceAt(r,way,d),Math.sqrt(2*7*Math.max(0,clear)))
  d=Math.min(tripLength(r.length),d+v*h);clear-=v*h
 }
 return {d,v,wait}
}
