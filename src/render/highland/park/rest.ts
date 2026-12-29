import * as T from 'three'
import {parkSeatAt,parkSeats,seatFloor,swingAngle,swingFeet,type ParkSeat} from '../../../world/homestead/park-seats.ts'
import type {Actor} from '../rest.ts'

type Spot={x:number,z:number}
type Trip={players:readonly Actor[],active:number,free:boolean,seconds:number,t:number}
const upright=new T.Quaternion()
// Sitting down in the hill park. Swings answer to whoever is on them.
export function parkRest(friends:()=>readonly Spot[],swings:()=>readonly T.Object3D[]){
 let seat:ParkSeat|undefined,leaving:ParkSeat|undefined,last=0
 const reach=[.02,.02]
 const stand=()=>{leaving=seat;seat=undefined}
 const place=(actor:Actor,s:ParkSeat,seconds:number,t:number)=>{
  const angle=s.swing===undefined?0:swingAngle(seconds,s.swing,reach[s.swing]!),feet=swingFeet(angle),p=actor.root.position
  p.set(s.x,s.swing===undefined?seatFloor:feet.y,s.swing===undefined?s.z:s.z+feet.z)
  actor.ridePose(t,upright);actor.root.rotation.set(angle,s.yaw,0)
 }
 return {
  sitting:()=>!!seat,
  nearby(x:number,z:number,before:()=>void){
   if(seat)return {label:seat.swing===undefined?'일어나기':'그네에서 내리기',run:stand}
   if(z>-101||z< -123||x>-7||x< -37)return undefined
   const taken=(s:ParkSeat)=>friends().some(p=>parkSeatAt(p.x,p.z)===s)
   const near=parkSeats.map(s=>({s,d:Math.hypot(x-s.x,z-s.z)})).filter(o=>o.d<1.45&&!taken(o.s)).sort((a,b)=>a.d-b.d)[0]?.s
   return near&&{label:near.swing===undefined?'앉아서 쉬기':'그네 타기',run:()=>{before();seat=near}}
  },
  carry({players,active,free,seconds,t}:Trip){
   const dt=Math.min(.1,Math.max(0,t-last));last=t
   const me=players[active]!
   if(seat&&!free)seat=undefined
   if(leaving){const s=leaving;leaving=undefined;if(free){me.root.position.set(s.x+Math.sin(s.yaw)*.95,seatFloor,s.z+Math.cos(s.yaw)*.95);me.root.rotation.set(0,s.yaw,0)}}
   const seats=players.map((a,i)=>{
    if(i===active)return seat
    const p=a.root.position
    return a.root.visible&&Math.abs(p.y-seatFloor)<.8?parkSeatAt(p.x,p.z):undefined
   })
   for(const i of [0,1]){const goal=seats.some(s=>s?.swing===i)?.42:.02;reach[i]=reach[i]!+(goal-reach[i]!)*Math.min(1,dt*.7)}
   seats.forEach((s,i)=>{if(s)place(players[i]!,s,seconds,t)})
   swings().forEach((g,i)=>{g.rotation.x=swingAngle(seconds,i,reach[i]!)})
  }
 }
}
