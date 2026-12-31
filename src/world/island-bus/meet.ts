import {busHalf,busLength,type Place} from './lane.ts'

// A bus somebody else drives cannot wait here, so the walker steps aside.
type Spot={x:number,z:number}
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
