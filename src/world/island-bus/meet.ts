import {standAt} from './bay.ts'
import {bayComing,busHalf,busLength,laneAt,turnFrom,type Place,type Way} from './lane.ts'
import type {Road} from './road.ts'

// Buses and people on foot. A bus without passengers stops for whoever is in
// its way; a friend's bus, which cannot wait here, has the walker step aside.
type Spot={x:number,z:number}
/** Free metres in front of a bus, given a walker on the same road. */
export function roadAhead(r:Road,way:Way,d:number,at:{s:number,l:number}){
 const along=(way>0?at.s:r.length-at.s)-standAt,right=way*at.l,bend=turnFrom(r.length)
 // The last turn needs the whole lay-by.
 if(along>bend-3.6&&-bayComing(r,way)*right<1.9)return Math.max(0,bend-1.5-d)
 if(along<d)return Infinity
 const lane=laneAt(r,way,along),here=way*lane.l
 return Math.abs(right-here)<busHalf+.75?Math.max(0,along-d-busLength/2-.9):Infinity
}
/** The nearest place beside a bus for somebody it would touch. */
export function stepFrom(bus:Place,p:Spot,free:(x:number,z:number)=>boolean,room=.42):Spot|undefined{
 const s=Math.sin(bus.yaw),c=Math.cos(bus.yaw),dx=p.x-bus.x,dz=p.z-bus.z,u=dx*c-dz*s,v=dx*s+dz*c
 const w=busHalf+room,l=busLength/2+room,out=.01
 if(Math.abs(u)>=w||Math.abs(v)>=l)return undefined
 const to=(a:number,b:number)=>({x:bus.x+a*c+b*s,z:bus.z-a*s+b*c}),side=u<0?-1:1,end=v<0?-1:1
 // Left of the bus is the open deck, so that comes before the rope rail.
 const ways=[[side*(w+out),v,w-Math.abs(u)],[w+out,v,w-u],[u,end*(l+out),l-Math.abs(v)+.5],[-w-out,v,w+u]] as const
 return [...ways].sort((a,b)=>a[2]-b[2]).map(([a,b])=>to(a,b)).find(q=>free(q.x,q.z))
}
// Which stand suits somebody: the nearer one, with some patience in between.
export function nearerStand(now:Way,main:number,isle:number,patience=14):Way{
 return now>0?(isle+patience<main?-1:1):(main+patience<isle?1:-1)
}
