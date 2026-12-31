import {along,gap,type Point} from '../life/resident-ground.ts'
import {advance,gatesOn} from '../life/resident-journeys.ts'
import {clear,type Way} from './ways.ts'

// A handful of people on one way, two abreast where there is room, one behind
// the other where there is not. Nobody walks through anybody else.
export type Pose=Point&{yaw:number,speed:number}
/** One walker: from their own spot onto the way, along it, and to the next spot. */
export type Walker={leave:number,arrive:number,at:(seconds:number)=>Pose}
export const lag=1.5
const ramp=.7,wide=.46,right=.46,smooth=[-.75,0,.75]
// Metres walked: a gentle first and last step on an otherwise steady pace.
const ease=(d:number)=>d<=-ramp?0:d>=ramp?d:(d+ramp)**2/(4*ramp)
const eased=(d:number,total:number)=>d<total/2?ease(d):total-ease(total-d)
function lineOf(points:readonly Point[]){
 const line=points.filter((p,k)=>!k||gap(p,points[k-1]!)>1e-4),lengths=line.slice(1).map((p,k)=>gap(p,line[k]!))
 return {points:[...line],lengths,total:lengths.reduce((a,b)=>a+b,0)}
}
// Nobody walks to the very start of the way if they can join it further on.
function joining(from:Point,ends:readonly Point[],reach:number){
 let cut=0,k=0,rest:Point[]=[...ends],best={rest,cut:0,gain:0}
 while(k<ends.length-1&&cut<reach){
  const a=rest[0]!,b=ends[k+1]!,l=gap(a,b),step=Math.min(.8,l,reach-cut),p={x:a.x+(b.x-a.x)*step/l,z:a.z+(b.z-a.z)*step/l}
  if(step<1e-3||step===l){k++;rest=ends.slice(k);cut+=l}else{rest=[p,...ends.slice(k+1)];cut+=step}
  const gain=gap(from,ends[0]!)+cut-gap(from,rest[0]!)
  if(rest.length>1&&gain>best.gain+.05&&clear(from,rest[0]!))best={rest,cut,gain}
 }
 return best
}
const ringReach=2.6,stallReach=8
export function convoy(way:Way,walkers:readonly {out:readonly Point[],into:readonly Point[]}[],start:number,pace:number,alone?:number):Walker[]{
 const ends=way.points
 const lines=walkers.map(({out,into})=>{
  const a=joining(out.at(-1)!,ends,out.length>2?stallReach:ringReach),b=joining(into[0]!,[...a.rest].reverse(),into.length>2?stallReach:ringReach),trunk=[...b.rest].reverse()
  return {lead:lineOf([...out,trunk[0]!]).total-a.cut,line:lineOf([...out,...trunk,...into]),rest:lineOf([trunk.at(-1)!,...into]).total-b.cut}
 })
 const run=Math.max(...lines.map((l,k)=>l.lead-k*lag)),back=walkers.length*lag,rest=Math.max(...lines.map((l,k)=>l.rest+k*lag))
 const total=run+way.total+rest+ramp*2,trip=advance(total,gatesOn(way).map(g=>({gate:g.gate,d:g.d+run})),start,pace,false,back)
 // The stretches with room for two, and how far into the open each of them is.
 const open:{from:number,to:number}[]=[];let d=0
 way.lengths.forEach((l,k)=>{if(way.room[k]===2){const before=open.at(-1);if(before&&before.to===d)before.to=d+l;else open.push({from:d,to:d+l})}d+=l})
 const spread=(d:number)=>{const o=open.find(o=>d>o.from&&d<o.to);return o?Math.min(1,(d-o.from)/3,(o.to-d)/3):0}
 return lines.map(({lead,line},k)=>{
  const side=alone!==undefined?alone:right+(k%2?-wide:wide)
  const walked=(seconds:number)=>eased(trip.at(seconds-start).d-ramp-run-k*lag+lead,line.total)
  const on=(d:number)=>{
   const reach=Math.min(1,d/1.2,(line.total-d)/1.2);let x=0,z=0
   for(const s of smooth){const p=along(line,(d+s*reach)/line.total,false);x+=p.x/3;z+=p.z/3}
   const a=along(line,(d-1.1*reach)/line.total,false),b=along(line,(d+1.1*reach)/line.total,false),l=Math.max(.5,gap(a,b)),off=side*spread(d-lead)
   return {x:x-(b.z-a.z)/l*off,z:z+(b.x-a.x)/l*off}
  }
  // The moments of the first and the last step, for everybody who waits for them.
  const when=(goal:number)=>{let a=start,b=start+trip.time;for(let i=0;i<22;i++){const m=(a+b)/2;if(walked(m)<goal)a=m;else b=m}return b}
  const leave=when(.02),arrive=when(line.total-.02)
  return {leave,arrive,at(seconds){
   const d=walked(seconds),here=on(d),e=.3,a=on(Math.max(0,d-e)),b=on(Math.min(line.total,d+e)),pace0=Math.abs(walked(seconds+.1)-walked(seconds-.1))/.2
   return {...here,yaw:Math.atan2(b.x-a.x,b.z-a.z),speed:Math.min(1,pace0/pace)}
  }}
 })
}
