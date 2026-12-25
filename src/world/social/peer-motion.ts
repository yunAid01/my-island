import {wrapHeading} from '../stride.ts'

type Position={x:number,y?:number,z:number}
type Sample=Position&{yaw:number,zone?:string,seed?:number,room?:string,park?:boolean,city?:boolean,vehicle?:string,session?:string}
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const samePlace=(a:Sample,b:Sample)=>a.zone===b.zone&&(a.zone==='home'||a.seed===b.seed)&&a.room===b.room&&a.park===b.park&&a.city===b.city&&a.session===b.session

// Render from the last displayed position to the newest confirmed snapshot
// over the observed network interval. No new packets or speculative movement.
export function peerMotion(fallback=.5,minimumSnap=6){
 let last:Sample|undefined,stamp=0,frame=0,duration=0,progress=0
 let sx=0,sy=0,sz=0,sa=0,x=0,y=0,z=0,yaw=0,tx=0,ty=0,tz=0,ta=0
 return (p:Sample,t:number,reset=false,goal:Position=p)=>{
  const dt=Math.max(0,t-frame),interval=t-stamp,arrival=p!==last,gy=goal.y??0
  const changed=goal.x!==tx||gy!==ty||goal.z!==tz||Math.abs(wrapHeading(p.yaw-ta))>1e-5
  const limit=Math.max(minimumSnap,(p.vehicle?15:p.city?12:6)*(interval>=.07&&interval<=1.5?interval:fallback)+1)
  const snap=reset||!last||t<frame||dt>1.5||!samePlace(last,p)||
   changed&&Math.hypot(goal.x-tx,goal.z-tz)>limit
  frame=t
  if(snap){
   x=tx=goal.x;y=ty=gy;z=tz=goal.z;yaw=ta=p.yaw
   last=p;stamp=t;duration=progress=0
   return {x,y,z,yaw,age:0,step:0}
  }
  if(arrival){last=p;stamp=t}
  if(changed){
   // Long idle heartbeats do not dictate the next walking animation.
   const cadence=arrival&&interval>=.07&&interval<=1.5?interval:fallback
   duration=arrival?clamp(cadence*1.04,.075,1.2):.22
   sx=x;sy=y;sz=z;sa=yaw;tx=goal.x;ty=gy;tz=goal.z;ta=p.yaw;progress=0
  }
  progress+=dt
  const u=duration?Math.min(1,progress/duration):1,a=x,b=z
  x=u===1?tx:lerp(sx,tx,u);y=u===1?ty:lerp(sy,ty,u);z=u===1?tz:lerp(sz,tz,u)
  yaw=u===1?ta:sa+wrapHeading(ta-sa)*u
  return {x,y,z,yaw,age:Math.max(0,t-stamp),step:Math.hypot(x-a,z-b)}
 }
}
