import {wrapHeading} from '../land/stride.ts'
import {forecast,type Going} from './walk-forecast.ts'

type Position={x:number,y?:number,z:number}
type Sample=Position&{yaw:number,zone?:string,seed?:number,room?:string,park?:boolean,city?:boolean,vehicle?:string,rail?:boolean,boat?:{on?:true},session?:string,go?:Going}
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const samePlace=(a:Sample,b:Sample)=>a.zone===b.zone&&(a.zone==='home'||a.seed===b.seed)&&a.room===b.room&&a.park===b.park&&a.city===b.city&&a.session===b.session

// Render from the last displayed position to the newest confirmed snapshot
// over the observed network interval. No new packets or speculative movement.
export function peerMotion(fallback=.5,minimumSnap=6){
 let last:Sample|undefined,stamp=0,frame=0,duration=0,progress=0
 let carried=false,ex=0,ey=0,ez=0,ea=0
 let sx=0,sy=0,sz=0,sa=0,x=0,y=0,z=0,yaw=0,tx=0,ty=0,tz=0,ta=0
 return (p:Sample,t:number,reset=false,goal:Position=p)=>{
  const dt=Math.max(0,t-frame),interval=t-stamp,arrival=p!==last,gy=goal.y??0
  const changed=goal.x!==tx||gy!==ty||goal.z!==tz||Math.abs(wrapHeading(p.yaw-ta))>1e-5
  const limit=Math.max(minimumSnap,(p.vehicle||p.rail||p.boat?.on?15:p.city?12:6)*(interval>=.07&&interval<=1.5?interval:fallback)+1)
  // A told walk is judged from where it had led by now, not from where it began.
  const led=goal===p&&last?.go?forecast({x:tx,y:ty,z:tz},last.go,interval):{x:tx,z:tz}
  const snap=reset||!last||t<frame||dt>1.5||!samePlace(last,p)||
   changed&&Math.hypot(goal.x-led.x,goal.z-led.z)>limit
  frame=t
  if(snap){
   x=tx=goal.x;y=ty=gy;z=tz=goal.z;yaw=ta=p.yaw
   last=p;stamp=t;duration=progress=0;carried=false;ex=ey=ez=ea=0
   return {x,y,z,yaw,age:0,step:0}
  }
  // A walk that says its own speed is carried on; what the guess missed fades out.
  if(goal===p&&(p.go||carried)){
   if(arrival){last=p;stamp=t;ex=x-goal.x;ey=y-gy;ez=z-goal.z;ea=wrapHeading(yaw-p.yaw);tx=goal.x;ty=gy;tz=goal.z;ta=p.yaw}
   carried=true;duration=progress=0
   const q=forecast({x:tx,y:ty,z:tz},p.go??[0,0,0],t-stamp),off=Math.hypot(ex,ez),keep=off?Math.max(Math.exp(-dt/.25),1-5.5*dt/off):Math.exp(-dt/.25),a=x,b=z
   ex*=keep;ey*=keep;ez*=keep;ea*=keep
   if(!p.go&&Math.hypot(ex,ez)<.01&&Math.abs(ey)<.01&&Math.abs(ea)<.01)carried=false
   x=q.x+ex;y=q.y+ey;z=q.z+ez;yaw=p.yaw+ea
   return {x,y,z,yaw,age:Math.max(0,t-stamp),step:Math.hypot(x-a,z-b)}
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
