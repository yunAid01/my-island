import {ground} from './journey.ts'

// World coordinates, in the same order as the five resident groups.
export const lanes=[
 {place:'광장 북쪽 · 큰 트리 앞',x:0,z:-1.64,rx:1.4,rz:.8,phase:1.46,period:8.9},
 {place:'광장 서쪽 · 텃밭 가는 길',x:-4.8,z:4.95,rx:1.23,rz:.95,phase:3.45,period:7.8},
 {place:'광장 동쪽 · 상점 가는 길',x:4.55,z:3.96,rx:.84,rz:1.12,phase:5.3,period:8.1},
 {place:'텃밭 북쪽 · 풍차 앞',x:-15.93,z:6.3,rx:2.1,rz:.91,phase:.65,period:12.4},
 {place:'낚시 연못 남쪽 · 상점 동편',x:14.95,z:10.68,rx:1.29,rz:.82,phase:2.62,period:9.9}
] as const
type Lane=typeof lanes[number]
type Point={x:number,z:number}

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
