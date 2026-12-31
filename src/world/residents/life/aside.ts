import {busHalf,type Place} from '../../island-bus/lane.ts'
import {step as sample,type Course} from '../../island-bus/lines/course.ts'
import {coaches} from '../../island-bus/lines/traffic.ts'
import {residentCanRest} from './resident-rail.ts'
import {gap,wanderPass,type Point} from './resident-ground.ts'

// A neighbour on the road walks to its edge as soon as a bus comes along,
// waits there until it is past and then catches up with the walk of the day.
/** A bus under way: `lean` is how far it keeps aside for another one. */
export type Run={course:Course,d:number,v:number,lean:number}
type Strip={at:Point[],room:number}
const room=busHalf+.7,tail=2.6,nose=4.6,hurry=2.3,far=30
let runs:readonly Run[]=[]
/** Told every frame by whoever drives the buses. */
export const setRuns=(next:readonly Run[])=>{runs=next}
const stripOf=({course:{at},d,v,lean}:Run):Strip=>{
 const line:Point[]=[],to=Math.min(at.length/3-1,Math.ceil((d+Math.min(26,nose+v*2.4))/sample))
 for(let k=Math.max(0,Math.floor((d-tail)/sample));k<=to;k++)line.push({x:at[k*3]!,z:at[k*3+2]!})
 return {at:line,room:room+lean}
}
const coachStrip=(p:Place):Strip=>({room,at:Array.from({length:25},(_,i)=>{const d=i*sample-tail;return {x:p.x+Math.sin(p.yaw)*d,z:p.z+Math.cos(p.yaw)*d}})})
function near(p:Point):Strip[]{
 const all:Strip[]=[]
 for(const r of runs){const k=Math.min(r.course.at.length/3-1,Math.round(r.d/sample))*3;if(Math.hypot(r.course.at[k]!-p.x,r.course.at[k+2]!-p.z)<far)all.push(stripOf(r))}
 for(const c of coaches())if(gap(c,p)<far)all.push(coachStrip(c))
 return all
}
const inside=(p:Point,all:readonly Strip[],less=0)=>all.find(s=>s.at.some(q=>gap(p,q)<s.room-less))
const firm=(p:Point)=>wanderPass(p.x,p.z)&&residentCanRest(p.x,p.z)
/** Whether the straight way there is open ground, and free of every bus. */
function open(a:Point,b:Point,all:readonly Strip[]){
 const n=Math.ceil(gap(a,b)/.35)
 for(let i=1;i<=n;i++){const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};if(!wanderPass(p.x,p.z)||inside(p,all,.05))return false}
 return true
}
/** The nearest firm place beside the way of the buses, on one's own side if it has room. */
export function besideRoad(p:Point,all:readonly Strip[]):Point|undefined{
 const s=inside(p,all);if(!s)return p
 let k=0;s.at.forEach((q,i)=>{if(gap(p,q)<gap(p,s.at[k]!))k=i})
 const a=s.at[Math.max(0,k-1)]!,b=s.at[Math.min(s.at.length-1,k+1)]!,l=gap(a,b)||1,nx=(b.z-a.z)/l,nz=(a.x-b.x)/l
 const own=(p.x-s.at[k]!.x)*nx+(p.z-s.at[k]!.z)*nz<0?-1:1,spots:Point[]=[]
 for(const side of [own,-own])for(const out of [.05,.4,.9])for(const on of [0,1,-1,2.2,-2.2]){
  const j=Math.max(0,Math.min(s.at.length-1,k+Math.round(on/sample))),q=s.at[j]!,r=side*(s.room+out)
  spots.push({x:q.x+nx*r,z:q.z+nz*r})
 }
 return spots.filter(q=>!inside(q,all)&&firm(q)).sort((u,v)=>gap(p,u)-gap(p,v)).find(q=>open(p,q,[]))
}
type Going=Point&{yaw:number,speed:number}
/** Steps one neighbour aside; `t` in seconds, `still` while they talk to somebody. */
export function aside(){
 let at:Point|undefined,goal:Point|undefined,trail:Point[]=[],chosen=0,last=-1,facing=0
 const reset=()=>{at=goal=undefined;trail=[]}
 const step=<N extends Going>(now:N,t:number,still=false):N|(Omit<N,'kind'>&{kind:'walk'})=>{
  const since=t-last,dt=Math.max(0,Math.min(.5,since));last=t
  // A short hitch goes on from where they stand; after a real gap they start afresh.
  if(since<0||since>5)reset()
  if(!at&&(still||!runs.length&&coaches().next().done))return now
  const all=near(at??now)
  if(!at){
   if(!inside(now,all))return now
   at={x:now.x,z:now.z};trail=[at];facing=now.yaw;chosen=-1
  }
  if(gap(trail.at(-1)!,now)>.4)trail.push({x:now.x,z:now.z})
  if(still)return {...now,...at,yaw:facing,speed:0,kind:'walk'}
  if(t-chosen>.2||chosen>t){
   chosen=t
   const away=inside(at,all)
   // Out of the way: on along the walk, as far as it can be seen from here.
   goal=away?besideRoad(at,all):[now,...trail.slice().reverse()].find(q=>open(at!,q,all))??(all.length?at:trail[0]!)
   if(!away&&!inside(now,all)&&goal===now)trail=[at]
  }else if(goal&&gap(goal,now)<.6&&!inside(now,all))goal=now
  const to=goal??at,left=gap(at,to),go=Math.min(left,Math.max(hurry,now.speed*1.6)*dt)
  if(left>1e-4){
   at={x:at.x+(to.x-at.x)*go/left,z:at.z+(to.z-at.z)*go/left};if(go>.004)facing=Math.atan2(to.x-at.x||Math.sin(facing),to.z-at.z||Math.cos(facing))
  }else{
   const bus=all[0]?.at[5];if(bus)facing=Math.atan2(bus.x-at.x,bus.z-at.z)
  }
  if(gap(at,now)<.05&&!inside(now,all)){reset();return now}
  return {...now,...at,yaw:facing,speed:dt>0?Math.min(1,go/dt/1.6):0,kind:'walk'}
 }
 return Object.assign(step,{reset})
}
