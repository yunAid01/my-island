import {ground} from '../../travel/journey.ts'
import {counter} from '../../shops/port-shops.ts'
import type {Region} from '../../land/terrain.ts'

type Point={x:number,z:number}
const pace=.95
// Along the pier and back, in metres from the greeting spot.
const spots:readonly Point[]=[{x:.12,z:1.5},{x:0,z:0},{x:.06,z:-.85},{x:.16,z:.7},{x:0,z:0}]
/** Unhurried steps around the greeting spot while nobody is near. */
export function stroll(){
 let next=NaN,n=0,goal:Point|undefined
 return {
  /** Where the cat stands after this frame, or nothing while it stays put. */
  step(t:number,dt:number,p:Point,home:Point,alone:boolean,busy:boolean,passes:(x:number,z:number)=>boolean):Point|undefined{
   if(Number.isNaN(next))next=t+9
   if(!alone){goal=undefined;next=Math.max(next,t+3);return}
   // A trick is finished first; the walk waits its turn.
   if(busy)return
   if(!goal){
    if(t<next)return
    const spot=spots[n++%spots.length]!
    goal={x:home.x+spot.x,z:home.z+spot.z};next=t+13+n*4.3%9
   }
   const left=Math.hypot(goal.x-p.x,goal.z-p.z),go=Math.min(left,pace*dt)
   if(left<.02){goal=undefined;return}
   const to={x:p.x+(goal.x-p.x)*go/left,z:p.z+(goal.z-p.z)*go/left}
   if(passes(to.x,to.z))return to
   goal=undefined
   return
  }
 }
}
/** Level planks, clear of the edge and of the stall. */
export function openPier(id:Region,seed:number,level:number,x:number,z:number){
 const c=counter(id,seed),y=ground(id,seed,x,z)
 return y!==null&&Math.abs(y-level)<.05&&Math.hypot(x-c.x,z-c.z)>2.3
}
