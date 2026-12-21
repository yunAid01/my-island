import {ground} from './journey.ts'
import {homeLots} from './community.ts'

// Each porch opens onto the same garden path used by the village geometry.
const addresses=['서쪽 초록 지붕','서쪽 빨간 지붕','동쪽 청록 지붕','동쪽 파란 지붕']
export const lanes=homeLots.map(([x,z],i)=>({
 place:addresses[i]!,x,z:z+4.33,rx:1.16+.06*i,rz:.52,phase:1.46+i*1.97,period:8.2+.57*i
}))
type Lane=typeof lanes[number]
type Point={x:number,z:number}

// Pick the open side of the path once, so passing the visitor cannot flip the shot.
export function greetingView(person:Point,guest:Point){
 const x=guest.x>person.x?-.88:.88
 return {x,z:Math.sqrt(1-x*x)}
}

export function walkAt(lane:Lane,seconds:number){
 const rate=2*Math.PI/lane.period,a=seconds*rate+lane.phase
 const c=Math.cos(a),s=Math.sin(a)
 const x=lane.x+lane.rx*c,z=lane.z+lane.rz*s
 const dx=-lane.rx*s,dz=lane.rz*c
 const y=ground('home',0,x,z)
 if(y===null)throw Error('Invalid walking route at '+lane.place)
 return {x,y,z,yaw:Math.atan2(dx,dz),speed:Math.min(1,Math.hypot(dx,dz)*rate/1.2)}
}

// Online walkers pause twice per lap. Only their greeting depends on
// the visitor, so no client needs to own a resident's position.
function sharedWalk(lane:Lane,clock:number,visitor:Point){
 const half=lane.period/2,ramp=.35,travel=half+ramp,leg=travel+2.2
 const lap=((clock+lane.phase)%(2*leg)+2*leg)%(2*leg)
 const time=lap%leg,left=travel-time
 const distance=time<ramp?time*time/(2*ramp):left<=0?half:
  left<ramp?half-left*left/(2*ramp):time-ramp/2
 const pose=walkAt(lane,(lap>=leg?half:0)+distance)
 const dx=visitor.x-pose.x,dz=visitor.z-pose.z
 const speed=pose.speed*Math.max(0,Math.min(1,time/ramp,left/ramp))
 const greet=speed===0&&Math.hypot(dx,dz)<3.25
 return {...pose,greet,speed,yaw:greet?Math.atan2(dx,dz):pose.yaw}
}

export function neighborWalk(lane:Lane){
 let seconds=0,last=0,pose=walkAt(lane,0),greet=false
 return (t:number,visitor:Point,sharedSeconds?:number)=>{
  if(sharedSeconds!==undefined&&Number.isFinite(sharedSeconds))return sharedWalk(lane,sharedSeconds,visitor)
  const dt=Math.max(0,Math.min(.1,t-last))
  last=t
  const dx=visitor.x-pose.x,dz=visitor.z-pose.z
  greet=Math.hypot(dx,dz)<(greet?3.85:3.25)
  if(greet)return {...pose,greet,yaw:Math.atan2(dx,dz),speed:0}
  seconds+=dt
  pose=walkAt(lane,seconds)
  return {...pose,greet}
 }
}
