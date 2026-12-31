import {busHalf,busLength,type Place} from '../lane.ts'
import {smooth} from '../../smooth.ts'
import {busOn,step,type Course} from './course.ts'

// Who else is on the road. A bus stops for anybody in its lane and keeps its
// distance from the bus ahead; nobody is waited for all day.
export type Spot={x:number,z:number}
/** Free metres before a bus, given somebody `room` metres wide on its way. */
export function clearTo(c:Course,d:number,p:Spot,room=.6,stand=.9){
 const {at}=c,to=Math.min(at.length/3-1,Math.ceil((d+18)/step))
 for(let k=Math.ceil((d+1)/step);k<=to;k++)if(Math.hypot(at[k*3]!-p.x,at[k*3+2]!-p.z)<busHalf+room)return Math.max(0,k*step-d-busLength/2-stand)
 return Infinity
}
/** A bus ahead going much the same way. */
export function busAhead(c:Course,d:number,other:Place){
 const me=busOn(c,d)
 if(Math.hypot(other.x-me.x,other.z-me.z)>20||Math.cos(other.yaw-me.yaw)<.3)return Infinity
 const back={x:other.x-Math.sin(other.yaw)*.9,z:other.z-Math.cos(other.yaw)*.9}
 return clearTo(c,d,back,.7,1.4)
}
/** On a narrow road two buses that meet both lean over to their own right. */
export function makeWay(p:Place,others:readonly Place[]):Place{
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);let lean=0
 for(const o of others){
  const x=o.x-p.x,z=o.z-p.z,along=Math.abs(x*s+z*c)
  if(along<14&&Math.cos(o.yaw-p.yaw)<-.5)lean=Math.max(lean,Math.min(.95,Math.max(0,(2-(x*c-z*s))/2))*smooth(14,6,along))
 }
 return lean?{...p,x:p.x-c*lean,z:p.z+s*lean}:p
}
const patience=8
/** Waits for whoever is held up by, though not for ever. */
export function waiting(){
 let held=0
 return (clear:number,dt:number)=>{held=clear<.4?held+dt:0;return held>patience?Infinity:clear}
}
// Another bus may need a bridge for itself: a player's bus then waits before
// it until the way is free, and tells in turn when it is on the bridge.
const holds:((i:number)=>boolean)[]=[],busy=new Set<number>()
export const holdBridge=(fn:(i:number)=>boolean)=>{holds.push(fn)}
export const bridgeHeld=(i:number)=>holds.some(fn=>fn(i))
export const setBridgeBusy=(i:number,on:boolean)=>{if(on)busy.add(i);else busy.delete(i)}
export const bridgeBusy=(i:number)=>busy.has(i)
/** Free metres up to a bridge that somebody else needs. */
export function bridgeAhead(c:Course,d:number){
 if(!c.bridge||!bridgeHeld(c.bridge[0]))return Infinity
 const left=c.bridge[1]-busLength-d
 return c.bridge[1]===0?(d<.1?0:Infinity):left>-1?Math.max(0,left):Infinity
}
export const onBridge=(c:Course,d:number)=>!!c.bridge&&d>=c.bridge[1]-20&&d<=c.bridge[2]
/** The school buses, told by whoever drives them. */
const others=new Map<string,Place>()
export const setCoach=(key:string,p?:Place)=>{if(p)others.set(key,p);else others.delete(key)}
export const coaches=()=>others.values()
