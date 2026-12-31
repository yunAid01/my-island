import {wrapHeading} from '../land/stride.ts'
import {forecast,type Going} from './walk-forecast.ts'

type Position={x:number,y?:number,z:number}
type Sample=Position&{yaw:number,zone?:string,seed?:number,room?:string,park?:boolean,city?:boolean,vehicle?:string,rail?:boolean,boat?:{on?:true},session?:string,go?:Going}
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const samePlace=(a:Sample,b:Sample)=>a.zone===b.zone&&(a.zone==='home'||a.seed===b.seed)&&a.room===b.room&&a.park===b.park&&a.city===b.city&&a.session===b.session

// A friend is drawn this far behind the news. A stop is told a moment after it
// happened: drawn at once, they would walk past the spot and slide back to it.
const behind=.05,ease=10
export const drawnBehind=behind+2/ease
const turnEase=14,quickest=12

// One coordinate that never jumps and never changes its speed at once: it
// follows the told path as if on a soft spring that does not swing back.
function glide(){
 let at=0,speed=0
 return {
  set(v:number){at=v;speed=0},
  step(goal:number,dt:number){
   const e=at-goal,k=speed+ease*e,fade=Math.exp(-ease*dt)
   at=goal+(e+k*dt)*fade
   speed=(speed-ease*k*dt)*fade
   if(Math.abs(at-goal)<.004&&Math.abs(speed)<.04){at=goal;speed=0}
   return at
  },
  speed:()=>speed
 }
}

// Between two messages the told place moves on evenly, or by the speed the walk
// was told with. What is drawn glides after it. No new packets.
export function peerMotion(fallback=.5,minimumSnap=6){
 let last:Sample|undefined,stamp=0,frame=0,duration=0,progress=0
 const gx=glide(),gy=glide(),gz=glide()
 let x=0,y=0,z=0,yaw=0
 // The told place now, where its present stretch began, and where it leads.
 let px=0,py=0,pz=0,pa=0,sx=0,sy=0,sz=0,sa=0,tx=0,ty=0,tz=0,ta=0
 return (p:Sample,t:number,reset=false,goal:Position=p)=>{
  const dt=Math.max(0,t-frame),interval=t-stamp,arrival=p!==last,high=goal.y??0
  const changed=goal.x!==tx||high!==ty||goal.z!==tz||Math.abs(wrapHeading(p.yaw-ta))>1e-5
  const limit=Math.max(minimumSnap,(p.vehicle||p.rail||p.boat?.on?15:p.city?12:6)*(interval>=.07&&interval<=1.5?interval:fallback)+1)
  // A told walk is judged from where it had led by now, not from where it began.
  const led=goal===p&&last?.go?forecast({x:tx,y:ty,z:tz},last.go,interval):{x:tx,z:tz}
  const snap=reset||!last||t<frame||dt>1.5||!samePlace(last,p)||
   changed&&Math.hypot(goal.x-led.x,goal.z-led.z)>limit
  frame=t
  if(snap){
   x=px=sx=tx=goal.x;y=py=sy=ty=high;z=pz=sz=tz=goal.z;yaw=pa=sa=ta=p.yaw
   gx.set(x);gy.set(y);gz.set(z)
   last=p;stamp=t;duration=progress=0
   return {x,y,z,yaw,age:0,step:0}
  }
  const go=goal===p?p.go:undefined,walked=goal===p&&!!last?.go
  if(arrival){last=p;stamp=t}
  if(changed){
   // Long idle heartbeats do not dictate the next walking animation.
   const cadence=arrival&&interval>=.07&&interval<=1.5?interval:fallback
   // The end of a told walk is known: no need to stretch the way there.
   duration=go||walked?0:arrival?clamp(cadence*1.04,.075,1.2):.22
   sx=px;sy=py;sz=pz;sa=pa;tx=goal.x;ty=high;tz=goal.z;ta=p.yaw;progress=0
  }
  progress+=dt
  if(go){
   const s=Math.min(2.6,t-stamp)-behind
   px=tx+go[0]*s;py=ty+go[1]*s;pz=tz+go[2]*s;pa=ta
  }else{
   const u=duration?Math.min(1,progress/duration):1
   px=u===1?tx:lerp(sx,tx,u);py=u===1?ty:lerp(sy,ty,u);pz=u===1?tz:lerp(sz,tz,u)
   pa=u===1?ta:sa+wrapHeading(ta-sa)*u
  }
  const a=x,b=z
  x=gx.step(px,dt);y=gy.step(py,dt);z=gz.step(pz,dt)
  // Feet follow the drawn way through a bend instead of sliding sideways.
  const vx=gx.speed(),vz=gz.speed()
  let face=pa
  if(Math.hypot(vx,vz)>1.2){
   const way=Math.atan2(vx,vz),near=(b:number)=>Math.abs(wrapHeading(way-b))<.9
   if(go)face=pa+wrapHeading(way-Math.atan2(go[0],go[2]))
   else if(!p.vehicle&&!p.rail&&!p.boat?.on&&(near(sa)||near(ta)))face=way
  }
  const turn=wrapHeading(face-yaw),most=quickest*dt
  yaw=Math.abs(turn)<1e-4?face:yaw+clamp(turn*(1-Math.exp(-turnEase*dt)),-most,most)
  return {x,y,z,yaw,age:Math.max(0,t-stamp),step:Math.hypot(x-a,z-b)}
 }
}
