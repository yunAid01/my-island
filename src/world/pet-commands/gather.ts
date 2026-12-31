import type {Floor} from '../park/parade.ts'
import {still,type Act,type Owner} from './acts.ts'
type Point={x:number,z:number}
/** One pet on its round: what it is after since when, and until when it still has its nose down. */
export type Picker={place:number,since:number,busy:number,got:number,goal?:Point}
export type Round={phase:'fetch'|'back'|'joy',since:number}
const {sin,cos,abs,PI,min,max}=Math,face=(a:Point,b:Point)=>Math.atan2(b.x-a.x,b.z-a.z),gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export const nibble=.24,joyful=1.1
/** How near is near enough. It grows with the time already spent, so nothing by a wall or under somebody's feet is ever out of reach. */
export const reach=(p:Picker,now:number,magnet:boolean)=>.55+(magnet?.6:0)+max(0,now-p.since-.9)*2.5
/** The nearest piece nobody else is after. */
export function choose<P extends Point>(pos:Point,lying:readonly P[],taken:readonly unknown[]):P|undefined{
 let best:P|undefined
 for(const p of lying)if(!taken.includes(p)&&(!best||gap(pos,p)<gap(pos,best)))best=p
 return best
}
/** As far towards `to` as there is firm ground. */
const towards=(pos:Point,to:Point,floor:Floor):Point=>{
 for(const k of [1,.75,.5,.25]){const x=pos.x+(to.x-pos.x)*k,z=pos.z+(to.z-pos.z)*k;if(floor(x,z)!==null)return {x,z}}
 return {x:pos.x,z:pos.z}
}
/** Seats in a half circle before the hunter, for up to three pets. */
const seats=[0,-.95,.95]
export function gatherAct(r:Round,p:Picker,k:number,pos:Point,owner:Owner,now:number,floor:Floor):Act{
 const act:Act={x:pos.x,z:pos.z,yaw:face(pos,owner),run:false,roll:0,hop:0}
 if(r.phase==='joy'){
  // Bow, let go of it all, and two proud hops.
  const age=now-r.since,bow=sin(PI*min(1,age/.4)),joy=age>.35?abs(sin((age-.35)*PI*2.6+k*.5)):0
  return {...act,pose:still(.3+1.5*joy,.3,{nod:.5*bow,bob:-.14*bow,hop:.42*joy})}
 }
 if(now<p.busy){const u=sin(PI*(1-(p.busy-now)/nibble));return {...act,yaw:p.goal?face(pos,p.goal):act.yaw,pose:still(.3,.5,{nod:.85*u,bob:-.24*u})}}
 if(r.phase==='fetch'&&p.goal){
  const d=gap(pos,p.goal)||1,to={x:p.goal.x+(pos.x-p.goal.x)/d*.35,z:p.goal.z+(pos.z-p.goal.z)/d*.35}
  return {...act,...towards(pos,to,floor),yaw:face(pos,p.goal),run:true,lead:true,speed:6.4,hop:.1*max(0,sin(now*13+k*2))}
 }
 const a=owner.yaw+seats[k%3]!,home={x:owner.x+1.35*sin(a),z:owner.z+1.35*cos(a)}
 if(gap(pos,home)<.15)return act
 return {...act,...towards(pos,home,floor),run:true,lead:true,speed:min(7.4,5+1.6*max(0,gap(pos,owner)-1)),hop:.12*max(0,sin(now*9+k))}
}
