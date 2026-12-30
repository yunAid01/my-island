import {swingShape} from '../../world/build/works.ts'
import {swingSeat} from '../../world/homestead/park-seats.ts'

// How far each built swing goes, shared by its rider and its ropes. A swing is
// known by where it hangs, and everybody sees the same clock.
type Hung={x:number,z:number,swing?:0|1}
const reach=new Map<string,number>(),pace=Math.sqrt(9.8/(swingShape.bar-swingSeat)),still=.02
let clock=0
const key=(s:Hung)=>s.x.toFixed(2)+','+s.z.toFixed(2)
export function keepTime(seconds:number){clock=seconds}
export function push(s:Hung,riding:boolean,dt:number){
 const k=key(s),now=reach.get(k)??still
 reach.set(k,now+((riding?.42:still)-now)*Math.min(1,dt*.7))
}
export const timeNow=()=>clock
// 0 while a ride is empty, 1 once somebody is well on their way.
export const ridden=(s:Hung)=>Math.min(1,((reach.get(key(s))??still)-still)/.38)
export const swayAngle=(s:Hung)=>(reach.get(key(s))??still)*Math.sin(pace*clock+(s.swing??0)*1.1)
