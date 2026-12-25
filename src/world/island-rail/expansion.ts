import {railStops,type StopId} from './route.ts'
type Point={x:number,z:number}
export const annex={x:140,z:-52,rx:34,rz:40,y:.28} as const
export const expansionBridge={from:64,to:110,z:-50,half:2.15,low:-1.62} as const
export const expansionEntrance={x:63,z:-50} as const
export const expansionPlaza={x:140,z:-51} as const
export const expansionPlots=[{x:134,z:-62},{x:146,z:-62},{x:134,z:-42},{x:146,z:-42}].map((p,role)=>({...p,role}))
export const expansionMetric=(x:number,z:number)=>Math.hypot((x-annex.x)/annex.rx,(z-annex.z)/annex.rz)
export function annexSurface(x:number,z:number){
 const d=expansionMetric(x,z)
 const u=Math.max(0,Math.min(1,(d-.86)/.18))
 return annex.y-2.55*u*u*(3-2*u)
}
export function bridgeSurface(x:number){return expansionBridge.low+(annex.y-expansionBridge.low)*Math.max(0,Math.min(1,(x-expansionBridge.from)/(expansionBridge.to-expansionBridge.from)))}
export const bridgeEnd=115
const bounds={left:120,right:160,back:-78,front:-26,radius:9}
const {left,right,back,front,radius:r}=bounds
const points:Point[]=[]
function row(x0:number,z0:number,x1:number,z1:number){
 const n=Math.ceil(Math.hypot(x1-x0,z1-z0))
 for(let i=0;i<n;i++)points.push({x:x0+(x1-x0)*i/n,z:z0+(z1-z0)*i/n})
}
function corner(x:number,z:number,a:number){
 const n=16
 for(let i=0;i<n;i++){const t=a+i/n*Math.PI/2;points.push({x:x+r*Math.cos(t),z:z+r*Math.sin(t)})}
}
row(left+r,back,right-r,back);corner(right-r,back+r,-Math.PI/2)
row(right,back+r,right,front-r);corner(right-r,front-r,0)
row(right-r,front,left+r,front);corner(left+r,front-r,Math.PI/2)
row(left,front-r,left,back+r);corner(left+r,back+r,Math.PI)
export const annexRailPoints=points
const lengths=[0]
for(let i=0;i<points.length;i++){const a=points[i]!,b=points[(i+1)%points.length]!;lengths.push(lengths[i]!+Math.hypot(a.x-b.x,a.z-b.z))}
export const annexRailLength=lengths.at(-1)!
const wrap=(d:number)=>(d%annexRailLength+annexRailLength)%annexRailLength
export function annexLine(distance:number){
 const d=wrap(distance)
 let lo=0,hi=points.length
 while(hi-lo>1){const m=(lo+hi)>>1;if(lengths[m]!<=d)lo=m;else hi=m}
 const a=points[lo]!,b=points[(lo+1)%points.length]!,u=(d-lengths[lo]!)/(lengths[lo+1]!-lengths[lo]!),dx=b.x-a.x,dz=b.z-a.z
 return {x:a.x+dx*u,z:a.z+dz*u,y:annex.y+.34,yaw:Math.atan2(dx,dz),tangent:Math.atan2(dz,dx)}
}
export function nearestRail(x:number,z:number){
 let best=Infinity,distance=0
 for(let i=0;i<points.length;i++){
  const a=points[i]!,b=points[(i+1)%points.length]!,dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
  const u=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l)),gap=Math.hypot(x-a.x-dx*u,z-a.z-dz*u)
  if(gap<best){best=gap;distance=lengths[i]!+Math.sqrt(l)*u}
 }
 return {gap:best,distance}
}
const stopLocations:Record<StopId,Point>={lantern:{x:140,z:back},sparkle:{x:right,z:-65},breakfast:{x:right,z:-39},gather:{x:140,z:front},sunset:{x:left,z:-62}}
export const annexStops=railStops.map(s=>{
 const p=stopLocations[s.id],distance=nearestRail(p.x,p.z).distance,line=annexLine(distance),angle=-line.tangent+Math.PI
 const nx=Math.sin(angle),nz=Math.cos(angle),origin={x:p.x-nx*1.55,z:p.z-nz*1.55}
 return {...s,distance,angle,origin,goal:{x:origin.x-nx*6.2,z:origin.z-nz*6.2},half:s.id==='gather'?6.5:5.5}
}).sort((a,b)=>a.distance-b.distance)
export type AnnexStop=typeof annexStops[number]
export const annexCrossings=[{x:left,z:-50},{x:right,z:-52}].map(p=>({...p,distance:nearestRail(p.x,p.z).distance}))
export const trackGap=(x:number,z:number)=>annexCrossings.some(p=>Math.hypot(p.x-x,p.z-z)<1.75)
export function localAt(s:AnnexStop,x:number,z:number){
 const u=x-s.origin.x,v=z-s.origin.z,c=Math.cos(s.angle),n=Math.sin(s.angle)
 return {x:u*c-v*n,z:u*n+v*c}
}
export function expansionGround(x:number,z:number):number|null|undefined{
 const b=expansionBridge
 if(x>=b.from&&x<=bridgeEnd&&Math.abs(z-b.z)<=b.half){
  if(Math.abs(z-b.z)>b.half-.16)return null
  return bridgeSurface(x)
 }
 if(expansionMetric(x,z)>=1.04)return undefined
 const h=annexSurface(x,z)
 if(h<-1.58)return null
 if(expansionPlots.some(p=>Math.abs(p.x-x)<3.2&&Math.abs(p.z-z)<3))return null
 for(const s of annexStops){const q=localAt(s,x,z);if(Math.abs(q.x)<s.half+1.15&&q.z> -5.2&&q.z<.08)return null}
 if(nearestRail(x,z).gap<1.5&&!trackGap(x,z))return null
 return trackGap(x,z)?h+.34*Math.max(0,Math.min(1,(1.6-nearestRail(x,z).gap)/.8)):h
}
export function crossingClosed(distance:number,x:number,z:number){
 if(!trackGap(x,z))return false
 return annexCrossings.some(p=>Math.hypot(p.x-x,p.z-z)<2&&crossingShut(p.distance,distance))
}
export function safeCrossingExit(distance:number,x:number,z:number){
 const p=annexCrossings.find(p=>Math.abs(p.x-x)<1.5&&Math.abs(p.z-z)<1.6&&crossingShut(p.distance,distance))
 if(!p)return
 const exit={x:p.x+(x>=p.x?2.45:-2.45),z}
 return expansionGround(exit.x,exit.z)!=null?exit:undefined
}
export function crossingShut(at:number,distance:number){return wrap(at-distance)<17||wrap(distance-at)<18}
export const annexNearStop=(x:number,z:number)=>annexStops.find(s=>Math.hypot(x-s.goal.x,z-s.goal.z)<1.6)
