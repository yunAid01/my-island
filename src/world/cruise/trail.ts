import {wrapHeading} from '../land/stride.ts'

// Pets on a pier or a deck walk in their friend's own footsteps, so they never
// cut through a railing or a bench.
export type Mark={x:number,y:number,z:number}
export type Heel=Mark&{yaw:number,step:number}
const gap=.12,keep=70
export function trail(){
 let marks:Mark[]=[]
 return {
  clear(){marks=[]},
  /** The same steps told in another frame, as when one goes aboard. */
  retell(to:(p:Mark)=>Mark){marks=marks.map(to)},
  push(p:Mark){const last=marks.at(-1);if(last&&Math.hypot(p.x-last.x,p.z-last.z)<gap)return;marks.push({x:p.x,y:p.y,z:p.z});if(marks.length>keep)marks.shift()},
  /** The place so many metres back, if one has walked that far. */
  back(metres:number):Mark|undefined{
   let left=metres
   for(let i=marks.length-1;i>0;i--){
    const a=marks[i]!,b=marks[i-1]!,l=Math.hypot(a.x-b.x,a.z-b.z)
    if(l>=left){const k=left/l;return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k}}
    left-=l
   }
   return undefined
  }
 }
}
export const heelAt=(index:number)=>1.15+.85*index
/** One pet's way to its place: quick when far, gentle when near, never sideways. */
export function heel(p:Heel,goal:Mark&{yaw?:number},dt:number):Heel{
 const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz)
 if(d>9)return {...goal,yaw:goal.yaw??p.yaw,step:0}
 const step=d<.02?0:Math.min(d,Math.min(7.5,d*7)*dt),k=d?step/d:0,face=d>.12?Math.atan2(dx,dz):goal.yaw??p.yaw
 return {x:p.x+dx*k,y:p.y+(goal.y-p.y)*(d<.02?1:k),z:p.z+dz*k,yaw:p.yaw+wrapHeading(face-p.yaw)*(1-Math.exp(-10*dt)),step}
}
