import {campusAvenue,campusBuilding,campusFountain,campusGround,campusHall,campusPlaza} from './layout.ts'
export type CampusPoint={x:number;z:number}
export const campusEntry={x:-7.3,z:35} as const
export const campusStairs={x:campusHall.x,front:2,back:campusHall.z+campusHall.d/2+4.5,width:16.8,steps:12} as const
export const campusBearCourt={x:35,z:14,r:3.6} as const
export const campusConnector={x:-5,z:12,w:5.1,d:3.4} as const
const inside=(p:CampusPoint,x:number,z:number,w:number,d:number,margin=0)=>Math.abs(p.x-x)<=w/2+margin&&Math.abs(p.z-z)<=d/2+margin
const circle=(p:CampusPoint,x:number,z:number,r:number)=>Math.hypot(p.x-x,p.z-z)<r
export function campusWalkClear(p:CampusPoint){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||campusBuilding(p.x,p.z,.38)||inside(p,campusHall.x,campusHall.z,campusHall.w,campusHall.d,.65))return false
 const a=campusAvenue,b=campusHall,s=campusStairs,f=campusFountain,q=campusPlaza,c=campusConnector
 if(circle(p,a.x,36,3.08)||circle(p,f.x,f.z,f.r+.52)||inside(p,campusBearCourt.x,campusBearCourt.z,2.6,1.8,.38))return false
 for(const x of [q.x-13,q.x+13])for(const z of [7,19]){
  if(inside(p,x,z,1.8,.62,.38)||circle(p,x+1.7,z,.5)||inside(p,x,z-2,2.4,.95,.38))return false
 }
 const street=Math.abs(p.x-a.x)<=a.width/2+2.25&&p.z>=a.z1+.4&&p.z<=a.z0
 const round=circle(p,a.x,36,7.5)
 const plaza=inside(p,q.x,q.z,q.w,q.d,-.38)
 const connector=inside(p,c.x,c.z,c.w,c.d,-.10)
 const stairs=Math.abs(p.x-s.x)<=s.width/2-.75&&p.z<=s.front&&p.z>=b.z+b.d/2+.40
 const garden=circle(p,campusBearCourt.x,campusBearCourt.z,campusBearCourt.r-.25)
 return street||round||plaza||connector||stairs||garden
}
// Actual tread tops rather than a smoothed invisible ramp. The curb is
// small enough to step; larger terrain, shrubs and walls are off the path.
export function campusWalkY(p:CampusPoint){
 const s=campusStairs,b=campusHall,a=campusAvenue
 if(Math.abs(p.x-s.x)<=s.width/2-.75&&p.z<=s.front+.34&&p.z>=b.z+b.d/2+.40){
  if(p.z<=s.back+.2)return b.base
  const i=Math.max(0,Math.min(s.steps-1,Math.round((s.front-p.z)/(s.front-s.back)*s.steps)))
  return Math.max(campusGround(p.x,p.z),b.base*(i+1)/s.steps)
 }
 if(circle(p,a.x,36,8))return .17
 if(circle(p,campusBearCourt.x,campusBearCourt.z,campusBearCourt.r))return campusGround(p.x,p.z)+.20
 const q=campusPlaza,c=campusConnector,f=campusFountain
 if(inside(p,q.x,q.z,q.w,q.d)||inside(p,c.x,c.z,c.w,c.d))return circle(p,f.x,f.z,f.r+1.35)?.265:.18
 return campusGround(p.x,p.z)+.08
}
export function campusWalk(p:CampusPoint,x:number,z:number,dt:number):CampusPoint{
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(dt)||dt<=0)return p
 const n=Math.max(1,Math.hypot(x,z)),len=4.6*Math.min(.1,dt),dx=x/n*len,dz=z/n*len
 let at=p
 // Substeps preserve collision even at a slow frame; slide along the path.
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
 for(let i=0;i<steps;i++){
  const a={x:at.x+dx/steps,z:at.z},b={x:campusWalkClear(a)?a.x:at.x,z:at.z+dz/steps}
  at=campusWalkClear(b)?b:campusWalkClear(a)?a:at
 }
 return at
}
