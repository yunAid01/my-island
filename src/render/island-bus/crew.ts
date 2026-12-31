import {boardWay,kerb,stageAt,type Spot3,type Way} from '../../world/island-bus/boarding.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {bayPlace} from '../../world/island-bus/lines/course.ts'
import {atBay,postOf,restAt,wayTo,type Act,type Rest} from '../../world/island-bus/lines/rest.ts'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {driverSeat,inBus} from '../../world/island-bus/seats.ts'
import {walkingGround} from '../../world/travel/journey.ts'

/** Where a driver is and what he does there. */
export type Pose=Spot3&{yaw:number,walked:number,drive:boolean,act?:Act}
const cushion=.6,stroll=1.05,called=2.7,heed=5
type Step=Spot3&{home?:true,post?:true}
const ground=(p:{x:number,z:number},y:number)=>walkingGround('home',0,p.x,p.z)??y
const side=(line:number)=>lines[line]!.base==='terminal'?1:-1
// One driver for each line. On his break until somebody comes near, then back
// at his post; when his bus is wanted he walks to the door and sits down at the
// wheel, and at the end of the day he gets off the same way.
export function busCrew(){
 const all=lines.map((_,line)=>{
  let seated=false,way:{way:Way,at:number,back:boolean}|undefined,now:Rest=postOf(line),path:Step[]=[],trail:Spot3[]=[],last=-9
  const p:Pose={...bayPlace(line),yaw:0,walked:0,drive:false}
  const put=(q:Spot3,yaw:number,dt:number)=>{p.walked=Math.hypot(q.x-p.x,q.z-p.z);p.x=q.x;p.y=q.y;p.z=q.z;const d=yaw-p.yaw;p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*9))}
  const stand=(q:{x:number,y:number,z:number},lift=0):Spot3=>({x:q.x,y:ground(q,q.y)+lift,z:q.z}),post=():Step=>({...stand(atBay(line,postOf(line).at)),post:true})
  const outTo=(r:Rest):Spot3[]=>wayTo(line,r).map((q,i,a)=>stand(q,i===a.length-1?r.lift:0))
  // The way back is the way he came.
  const home=():Step[]=>[...trail.slice().reverse().map(q=>({...q,home:true as const})),post()]
  return {
   pose:p,
   /** Whether he is about at all, not merely where he was last seen. */
   here:(t:number)=>t-last<1,
   /** Still on his way to the wheel, or down from it. */
   busy:(t:number)=>!!way&&t-last<1,
   atPost:()=>!seated&&!way&&!path.length&&now.act==='stand'&&now.at===postOf(line).at,
   /** `guest` is whoever stands nearest to the bay. */
   tick(bus:Place,driving:boolean,guest:{x:number,z:number}|undefined,seconds:number,t:number){
    const base=driving?bus:bayPlace(line),gone=t-last>1||Math.hypot(p.x-base.x,p.z-base.z)>14,dt=Math.min(.1,Math.max(0,t-last));last=t
    const wheel=inBus(bus,driverSeat,cushion),his=atBay(line,postOf(line).at)
    if(gone){
     // Nobody was looking: he is simply where he should be.
     way=undefined;path=[];seated=driving;now=restAt(line,seconds);trail=outTo(now)
     if(!driving)Object.assign(p,stand(atBay(line,now.at),now.lift),{yaw:bus.yaw+now.yaw})
    }
    if(driving&&!seated&&!way){
     way={way:boardWay({...p},[...trail.length?home():[],stand(kerb(bus,side(line)))],bus,side(line),driverSeat,cushion,called),at:t,back:false}
    }
    if(!driving&&seated&&!way){way={way:boardWay(post(),[stand(kerb(bus,side(line)))],bus,side(line),driverSeat,cushion,1.6),at:t,back:true};seated=false}
    p.drive=false;p.act=undefined
    if(way){
     const s=stageAt(way.way,t-way.at,way.back);put(s,s.yaw,dt)
     if(s.done){seated=!way.back;way=undefined;now=postOf(line);path=[];trail=[]}
     return
    }
    if(seated){p.x=wheel.x;p.y=wheel.y;p.z=wheel.z;p.yaw=bus.yaw;p.walked=0;p.drive=true;return}
    const near=guest&&(Math.hypot(guest.x-his.x,guest.z-his.z)<heed||Math.hypot(guest.x-p.x,guest.z-p.z)<2.6),want=near?postOf(line):restAt(line,seconds)
    if(want.at!==now.at)path=[...home(),...outTo(want)]
    now=want
    if(path.length){
     const q=path[0]!,l=Math.hypot(q.x-p.x,q.z-p.z),go=Math.min(l,(near?called:stroll)*dt),u=l>.001?go/l:1
     put({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,z:p.z+(q.z-p.z)*u},l>.03?Math.atan2(q.x-p.x,q.z-p.z):p.yaw,dt)
     if(l-go<.01){path.shift();if(q.post)trail=[];else if(q.home)trail.pop();else trail.push(q)}
     return
    }
    const look=near&&guest?Math.atan2(guest.x-p.x,guest.z-p.z):bus.yaw+now.yaw
    put(p,look,dt);p.act=near?undefined:now.act
   }
  }
 })
 return all
}
