// 미래도시 pedestrians. Each walks a loop along the sidewalks, crosses only
// at zebra crossings, starts across a signalled one only while the walk
// light is steady (never on the flashing light), finishes a crossing once
// started, and browses a shop window at the end of the loop until its next
// round. Rounds repeat every `walkerLap`, so any moment can be looked up.
import {cityRoads} from './city-district.ts'
import {walkAt,crosswalks,type Crosswalk} from './city-signals.ts'

const {hypot,atan2,floor}=Math
const {avenue,street,spine,half}=cityRoads
// Sidewalk centre lines.
const aS=avenue+half+1.3,aN=avenue-half-1.6,sW=spine-half-1.2,sE=spine+half+1.2,tN=street-2-1.2,tS=street+2+1.2
const cross=(x:number,z:number)=>crosswalks.find(c=>Math.abs(c.x-x)<.01&&Math.abs(c.z-z)<.01)!
type Leg=readonly [x:number,z:number,crossing?:Crosswalk]
// A point list; a third entry marks the leg that ends at that point as a crossing.
const routes:readonly (readonly Leg[])[]=[
 [[-30,aS],[-6,aS],[-6,aN,cross(-6,avenue)],[-14,aN],[-14,aS,cross(-14,avenue)],[-30,aS]],
 [[20,aS],[sE,aS],[sE,-13],[sW,-13,cross(spine,-13)],[sW,aS],[-6,aS],[-6,aN,cross(-6,avenue)],[6,aN],[6,aS,cross(6,avenue)],[20,aS]],
 [[-20,tN],[-5.5,tN],[-5.5,tS,cross(-5.5,street)],[sW,tS],[sW,18.6],[sE,18.6,cross(spine,18.6)],[sE,tS],[5.5,tS],[5.5,tN,cross(5.5,street)],[sE,tN],[sE,9.5],[sW,9.5,cross(spine,9.5)],[sW,tN],[-20,tN]],
 [[sE,-10],[sE,8],[sE,-10]],
 [[36,tS],[24,tS],[24,tN,cross(24,street)],[12,tN],[12,tN+.01],[24,tN],[24,tS,cross(24,street)],[36,tS]]
]
export const walkerLap=180
type Spec={route:number,speed:number,start:number,shirt:number,pants:number,hair:number,height:number}
const spec=(route:number,speed:number,start:number,shirt:number,pants:number,hair:number,height=1):Spec=>({route,speed,start,shirt,pants,hair,height})
const specs:Spec[]=[
 spec(0,1.3,0,0xe07a5f,0x3d405b,0x2b2321),spec(0,1.2,60,0x81b29a,0x5a5a66,0x5b3a29,.94),spec(0,1.42,120,0xf2cc8f,0x2f3e46,0x1d1d1f,1.04),
 spec(1,1.35,10,0x5c80bc,0x30343f,0x2b2321),spec(1,1.25,70,0xe9c46a,0x6d597a,0x7a4b2a,.96),spec(1,1.4,130,0xf4a261,0x264653,0x1d1d1f),
 spec(2,1.3,20,0x9a8c98,0x22223b,0x3b2a20,1.02),spec(2,1.18,85,0xc9ada7,0x4a4e69,0x1d1d1f,.92),spec(2,1.45,145,0x2a9d8f,0x343a40,0x5b3a29),
 spec(3,1.1,40,0xb5838d,0x6d6875,0xd9d9d9,.95),
 spec(4,1.32,30,0x6a994e,0x386641,0x2b2321),spec(4,1.22,110,0xbc4749,0x2b2d42,0x1d1d1f,.98)
]
export const cityWalkers=specs.map(({shirt,pants,hair,height})=>({shirt,pants,hair,height}))

export type WalkerState={x:number,z:number,yaw:number,moving:boolean,stride:number,crossing:boolean}
const dt=.1,rows=Math.round(walkerLap/dt)
let table:Float32Array[]|undefined
function simulate(){
 // Each walker: one round from its start time, then browsing until the next.
 return specs.map(w=>{
  const pts=routes[w.route]!,out=new Float32Array(rows*6)
  let leg=1,x=pts[0]![0],z=pts[0]![1],yaw=0,stride=0,started=false
  const total=rows*2
  for(let n=0;n<total;n++){
   const t=n*dt+w.start,local=n%rows
   let moving=false,onCross=false
   if(leg<pts.length){
    const [tx,tz,c]=pts[leg]!,d=hypot(tx-x,tz-z)
    // At the kerb of a signalled crossing: go only on a steady walk light.
    const mayGo=!c||started||!c.signal||walkAt(t,c.signal[0],c.signal[1])==='walk'
    if(mayGo){
     if(c)started=true
     const step=Math.min(d,w.speed*dt)
     if(d>1e-4)yaw=atan2(tx-x,tz-z)
     x+=(tx-x)/(d||1)*step;z+=(tz-z)/(d||1)*step;stride+=step;moving=step>0
     onCross=!!c
     if(d-step<1e-4){leg++;started=false}
    }
   }
   if(n>=rows){const o=((local+floor(w.start/dt))%rows)*6;out.set([x,z,yaw,moving?1:0,stride,onCross?1:0],o)}
   if(local===rows-1){leg=1;x=pts[0]![0];z=pts[0]![1]}
  }
  return out
 })
}
export function walkerAt(t:number,i:number):WalkerState{
 table??=simulate()
 const r=table[i]!,u=((t%walkerLap+walkerLap)%walkerLap)/dt,a=floor(u)%rows,b=(a+1)%rows,f=u-floor(u)
 const A=a*6,B=b*6,near=hypot(r[B]!-r[A]!,r[B+1]!-r[A+1]!)<1
 const mix=(c:number)=>near?r[A+c]!+(r[B+c]!-r[A+c]!)*f:r[A+c]!
 let dy=r[B+2]!-r[A+2]!;if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI
 return {x:mix(0),z:mix(1),yaw:r[A+2]!+dy*(near?f:0),moving:r[A+3]!>0,stride:mix(4),crossing:r[A+5]!>0}
}
// The longest time any walker needs for its round (tests keep it under a lap).
export function walkerRoundTime(i:number){
 const w=specs[i]!,pts=routes[w.route]!
 let leg=1,x=pts[0]![0],z=pts[0]![1],started=false,n=0
 while(leg<pts.length&&n<rows*2){
  const t=n*dt+w.start,[tx,tz,c]=pts[leg]!,d=hypot(tx-x,tz-z)
  if(!c||started||!c.signal||walkAt(t,c.signal[0],c.signal[1])==='walk'){
   if(c)started=true
   const step=Math.min(d,w.speed*dt);x+=(tx-x)/(d||1)*step;z+=(tz-z)/(d||1)*step
   if(d-step<1e-4){leg++;started=false}
  }
  n++
 }
 return n*dt
}
export const walkerRoutes=routes
