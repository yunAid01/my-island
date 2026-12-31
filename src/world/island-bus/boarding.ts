import type {Place} from './lane.ts'
import {busFloor,inBus} from './seats.ts'

// Getting on and off on foot: along the kerb to the door, up the step, round
// to the seat and down on it. Getting off is the same walk the other way.
/** The middle of the door and half its width, in metres before the middle of the bus. */
export const door={z:.3,half:.35,step:.3} as const
export type Side=1|-1
export type Spot3={x:number,y:number,z:number}
/** Where one stands before the door; `side` 1 is on the left of the bus. */
export const kerb=(bus:Place,side:Side,out=1.45):Place=>inBus(bus,{x:side*out,z:door.z},0)
type Leg={a:Spot3,b:Spot3,from:number,time:number,yaw:number,size:readonly [number,number],sits?:true}
export type Way={legs:readonly Leg[],time:number,yaw:number}
const flat=(a:Spot3,b:Spot3)=>Math.hypot(b.x-a.x,b.z-a.z)
/** The whole walk. `outside` leads from where one stands to the kerb. */
export function boardWay(from:Spot3,outside:readonly Spot3[],bus:Place,side:Side,seat:{x:number,z:number},cushion:number,hurry=2.6):Way{
 const at=(x:number,z:number,y:number):Spot3=>inBus(bus,{x,z},y),spots=[from,...outside]
 const far=spots.slice(1).reduce((s,q,i)=>s+flat(spots[i]!,q),0),pace=Math.max(hurry,Math.min(5.4,far/1.8))
 const legs:Leg[]=[];let time=0,last=from
 const go=(b:Spot3,speed:number,size:readonly [number,number],sits?:true)=>{
  const l=flat(last,b);if(l<.02&&Math.abs(b.y-last.y)<.02)return
  const span=Math.max(l/speed,sits?.3:.05);legs.push({a:last,b,from:time,time:span,yaw:sits||l<.02?bus.yaw:Math.atan2(b.x-last.x,b.z-last.z),size,...(sits&&{sits})});time+=span;last=b
 }
 for(const q of outside)go(q,pace,[0,0])
 go(at(side*1.02,door.z,door.step),1.9,[0,.8]);go(at(side*.4,door.z,busFloor),1.9,[.8,1])
 go(at(seat.x,door.z,busFloor),2,[1,1]);go(at(seat.x,seat.z,cushion),2,[1,1],true)
 return {legs,time,yaw:bus.yaw}
}
export type Stage=Spot3&{yaw:number,/** 0 as big as ever, 1 as small as in the seat. */size:number,sits:boolean,done:boolean}
/** Where one is after so many seconds; `back` for getting off. */
export function stageAt(w:Way,seconds:number,back=false):Stage{
 const t=Math.max(0,Math.min(w.time,back?w.time-seconds:seconds)),leg=w.legs.find(l=>t<l.from+l.time)??w.legs.at(-1)!,u=leg.time?Math.min(1,(t-leg.from)/leg.time):1,{a,b}=leg
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u,yaw:back&&!leg.sits?leg.yaw+Math.PI:leg.yaw,size:leg.size[0]+(leg.size[1]-leg.size[0])*u,sits:!!leg.sits,done:seconds>=w.time}
}
