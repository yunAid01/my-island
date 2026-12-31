import {railClock} from '../../island-rail/footing.ts'
import {ahead,railNear} from '../../island-rail/line.ts'
import {trainAt,trainBack,trainFront} from '../../island-rail/timetable.ts'
import {riderSeat} from '../seats.ts'
import {courseBy,courseCount,step,type Course} from './course.ts'

// Where friends on a bus are, read back from their own place and heading. A
// pose only says that they ride (`rail`), so nothing new has to be sent. Lines
// share the village roads: a friend keeps the line they set out on until the
// roads part, and only then can it turn out to be another one.
export type Friend={course:Course,d:number,v:number,seen:number}
// The same word means the train, which passes close by the stops.
function onTrain(x:number,z:number){
 const clock=railClock(),rail=railNear(x,z)
 if(clock===undefined||!rail||rail.d>1.6)return false
 const d=ahead(trainAt(clock).distance,rail.s)
 return d<trainFront+10&&d>trainBack-10
}
type Hit={d:number,off:number}
function nearest({at}:Course,x:number,z:number,yaw:number,from:number,to:number,stride:number):Hit{
 const n=at.length/3-1;let best=-1,off=Infinity
 for(let k=Math.max(0,Math.floor(from/step));k<=Math.min(n,Math.ceil(to/step));k+=stride){
  const l=Math.hypot(at[k*3]!-x,at[k*3+2]!-z)
  if(l>=off)continue
  const a=Math.max(0,k-1),b=Math.min(n,k+1)
  if(Math.cos(Math.atan2(at[b*3]!-at[a*3]!,at[b*3+2]!-at[a*3+2]!)-yaw)>.2){off=l;best=k}
 }
 return {d:best*step,off}
}
export function friendRides(){
 const all=new Map<number,Friend>()
 let now=0
 const fresh=(f?:Friend)=>f&&now-f.seen<.3?f:undefined
 return {
  tick(t:number){now=t},
  of:(role:number)=>fresh(all.get(role)),
  riding:()=>[...all].filter(([,f])=>fresh(f)),
  track(role:number,x:number,z:number,yaw:number,t:number):Friend|undefined{
   const q=riderSeat(role),s=Math.sin(yaw),c=Math.cos(yaw),u=x-q.x*c-q.z*s,v=z+q.x*s-q.z*c,known=all.get(role),old=known&&t-known.seen<1.5?known:undefined
   if(old){
    const hit=nearest(old.course,u,v,yaw,old.d-5,old.d+34,1)
    if(hit.off<1.7){
     // Never backwards: a late packet only makes the bus a little slower.
     const dt=Math.max(1e-3,t-old.seen),d=Math.max(old.d,old.d+(hit.d-old.d)*(1-Math.exp(-9*dt))),f={course:old.course,d,v:(d-old.d)/dt,seen:t}
     all.set(role,f);return f
    }
   }
   if(!old&&onTrain(x,z)){all.delete(role);return undefined}
   let best:Friend|undefined,near=2.4
   for(let k=0;k<courseCount;k++){
    const course=courseBy(k),hit=nearest(course,u,v,yaw,0,course.total,2),felt=hit.off-(old&&course.line===old.course.line?.6:0)
    if(felt<near-.05){near=felt;best={course,d:hit.d,v:0,seen:t}}
   }
   if(best)all.set(role,best);else all.delete(role)
   return best
  }
 }
}
