import {smooth} from '../smooth.ts'
import {standAt} from './bay.ts'
import {busRoads,type Road} from './road.ts'

// The way of a minibus along its road. It pulls out of the lay-by, keeps to
// the right, turns round in the lay-by at the far side and stands there ready
// to go back. Going home is the same drive, counted from the other end.
export type Way=1|-1
export type Place={x:number,y:number,z:number,yaw:number,pitch:number}
// The tail swings out in a turn, so it starts from nearer the middle.
const tuck=.05,berth=2.95,pullOut=7,turn=(tuck+berth)/2
export const busLength=3.6,busHalf=.9,axle=1
const run=(length:number)=>length-standAt*2
/** Metres driven from one stand to the other, the turn included. */
export const tripLength=(length:number)=>run(length)+Math.PI*turn
/** Where the last turn begins. */
export const turnFrom=run
// On which side of its way a bus finds the lay-by it leaves (or comes to).
export const bayLeaving=(r:Road,way:Way)=>way>0?r.side:r.far===1?-1:1
export const bayComing=(r:Road,way:Way)=>way>0?r.far:r.side===1?-1:1
// The village road is narrower than the bridge.
const lane=(r:Road,s:number)=>.25+.35*smooth(r.bridge+3,r.bridge+12,s)
// Metres along the road and to its right after `d` metres of driving.
export function laneAt(r:Road,way:Way,d:number){
 const end=run(r.length),go=Math.min(d,end),bend=Math.max(0,Math.min(Math.PI,(d-go)/turn)),along=standAt+go+turn*Math.sin(bend),s=way>0?along:r.length-along
 const keep=lane(r,s),from=bayLeaving(r,way)*berth,to=bayComing(r,way)
 const right=d<end?from+(keep-from)*smooth(0,pullOut,d)+(-to*tuck-keep)*smooth(end-6,end,d):to*(turn*(1-Math.cos(bend))-tuck)
 return {s,l:way*right}
}
// A point beside the middle of the road, seen the way it leaves the village.
export function roadPoint({line,rise,length}:Road,s:number,l:number):Place{
 const f=Math.max(0,Math.min(length-1e-6,s)),n=Math.floor(f),t=f-n
 const dir=(i:number)=>{const k=Math.max(0,Math.min(length-1,i)),[x,z]=line[k]!,[u,v]=line[k+1]!,r=Math.hypot(u-x,v-z);return [(u-x)/r,(v-z)/r] as const}
 // Turn from one metre to the next evenly, or the lay-by would jolt.
 const [a,c]=t<.5?[dir(n-1),dir(n)]:[dir(n),dir(n+1)],w=t<.5?t+.5:t-.5
 const dx=a[0]+(c[0]-a[0])*w,dz=a[1]+(c[1]-a[1])*w,r=Math.hypot(dx,dz),[x,z]=line[n]!,[u,v]=line[n+1]!
 return {x:x+(u-x)*t-dz/r*l,y:rise[n]!+(rise[n+1]!-rise[n]!)*t,z:z+(v-z)*t+dx/r*l,yaw:Math.atan2(dx,dz),pitch:0}
}
export function busAt(i:number,way:Way,d:number):Place{
 const r=busRoads()[i]!,at=(k:number)=>{const q=laneAt(r,way,k);return roadPoint(r,q.s,q.l)}
 const p=at(d),total=tripLength(r.length),span=(k:number)=>[at(Math.max(0,d-k)),at(Math.min(total,d+k))] as const,[a,c]=span(axle),[e,f]=span(.6),flat=Math.hypot(c.x-a.x,c.z-a.z)
 // Both axles keep to the ground, over the boards of the crossing too.
 return {...p,y:(a.y+c.y)/2,yaw:Math.atan2(f.x-e.x,f.z-e.z),pitch:-Math.atan2(c.y-a.y,flat)}
}
// The bus road under a point, with metres along it and to the right. Where two
// lines share the paving, `keep` is the one a bus was already on.
export type OnRoad={i:number,s:number,l:number}
export function onBusRoad(x:number,z:number,keep=-1):OnRoad|undefined{
 if(Math.abs(x)<60&&z>-70&&(x<-68||x>-18||z>-30))return undefined
 let best:OnRoad|undefined,near=6.5
 busRoads().forEach(({line,bridge},i)=>{
  if(bridge<1e9&&(x*line[0]![0]<0||z*line[0]![1]<0))return
  // Beyond a stand no bus is ever driven, and another line may begin there.
  for(let k=standAt-3;k<line.length-standAt+4;k++){
   const [ax,az]=line[k-1]!,dx=line[k]![0]-ax,dz=line[k]![1]-az
   if(Math.abs(x-ax)>8||Math.abs(z-az)>8)continue
   const t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)
   if(k===standAt-3&&t<-.05||k===line.length-standAt+3&&t>1.05)continue
   // On the outside of a bend a point may lie between two samples.
   const u=Math.max(0,Math.min(1,t)),d=Math.hypot(x-ax-u*dx,z-az-u*dz)
   const felt=i===keep?d-.6:d
   if(felt<near){near=felt;best={i,s:k-1+u,l:(z-az)*dx-(x-ax)*dz<0?-d:d}}
  }
 })
 return best
}
// Metres driven when a passenger is seen at this place of the road. Near the
// end the nearest point of the drive tells, for there the road bends back.
export function drivenAt(r:Road,way:Way,{s,l}:{s:number,l:number}){
 const along=(way>0?s:r.length-s)-standAt,end=run(r.length)
 if(along<end-7)return Math.max(0,along)
 let best=end-7,near=Infinity
 for(let d=end-7;d<=tripLength(r.length);d+=.2){const q=laneAt(r,way,d),off=Math.hypot(q.s-s,q.l-l);if(off<near){near=off;best=d}}
 return best
}
