import type {Pose} from './pair.ts'
import {wrapHeading} from './stride.ts'

// Presence updates arrive roughly every 120 ms while walking. Interpolate from
// the last rendered position, never beyond the latest confirmed location.
export function parkWalker(){
 let last:Pose|undefined,stamp=0,frame=0,duration=0,progress=0
 let startX=0,startZ=0,startYaw=0,x=0,z=0,yaw=0
 return (p:Pose,t:number,reset=false)=>{
  const dt=Math.max(0,t-frame)
  frame=t
  if(reset||!last||dt>.3||Math.hypot(p.x-x,p.z-z)>6){
   x=p.x;z=p.z;yaw=p.yaw;duration=0;stamp=t;last=p
  }else if(last!==p){
   const interval=t-stamp
   duration=interval>.3?.12:Math.max(.075,Math.min(.155,interval))
   last=p;stamp=t;progress=0;startX=x;startZ=z;startYaw=yaw
  }
  progress+=dt
  const age=Math.max(0,t-stamp),u=duration?Math.min(1,progress/duration):1
  const a=x,b=z
  x=u===1?p.x:startX+(p.x-startX)*u
  z=u===1?p.z:startZ+(p.z-startZ)*u
  yaw=u===1?p.yaw:startYaw+wrapHeading(p.yaw-startYaw)*u
  return {x,z,yaw,age,step:Math.hypot(x-a,z-b)}
 }
}
