import {ground} from '../../travel/journey.ts'

// Everyone spends the day round the big square, where the four players meet,
// and goes home to the harbour or an island of their own.
const corners=[[-9.6,.6],[7.2,1.6],[7.8,-3.6],[-10.6,-7.8],[9.4,-9.4]] as const
const addresses=['부두 옆 초록 지붕','부두 옆 빨간 지붕','부두 옆 청록 지붕','북서쪽 분홍 지붕','북동쪽 연두 지붕']
export const lanes=corners.map(([x,z],i)=>({
 place:addresses[i]!,x,z,rx:1.16+.06*i,rz:.52,phase:1.46+i*1.97,period:8.2+.57*i
}))
type Lane=typeof lanes[number]
type Point={x:number,z:number}

// From the front of the porch both heads stay outside the resident's silhouette.
export function visitorMark(lane:Point,role:number){
 return {x:lane.x+(role===0?-1.62:1.62),z:lane.z+1.43}
}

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
 let blend=0,previousTime:number|undefined
 let previous:ReturnType<typeof walkAt>|undefined
 let seconds=0,last=0,pose=walkAt(lane,0),greet=false
 return (t:number,visitor:Point,sharedSeconds?:number,meeting=false)=>{
  if(sharedSeconds!==undefined&&Number.isFinite(sharedSeconds)){
   const path=sharedWalk(lane,sharedSeconds,visitor)
   // The shared clock keeps running during a visit. Ease off the path and
   // rejoin its current position once both visitors finish talking.
   const dt=previousTime===undefined?1:Math.max(0,t-previousTime)
   previousTime=t
   blend=Math.min(1,Math.max(0,blend+(meeting?1:-1)*dt/.85))
   if(!blend){previous=path;return path}
   const u=blend*blend*(3-2*blend)
   const x=path.x+(lane.x-path.x)*u,z=path.z+(lane.z-path.z)*u
   const dx=x-(previous?.x??x),dz=z-(previous?.z??z)
   const speed=blend===1||!dt?0:Math.min(1,Math.hypot(dx,dz)/dt/1.2)
   const yaw=speed>.08?Math.atan2(dx,dz):0
   previous={x,z,y:ground('home',0,x,z)??path.y,speed,yaw}
   return {...previous,greet:meeting&&blend===1}
  }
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
