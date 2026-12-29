import {homeSites} from './sites.ts'
import {nearHomeRoad} from './roads.ts'
import type {Spot} from './wild-shore.ts'

// The low fence down both sides of each yard, from the middle of its home.
const line:readonly Spot[]=[[-10.4,2],[-10.4,13],[-8.6,14.6]]
export const yardFences=[line,line.map(([x,z]):Spot=>[-x,z])] as const
export const fenceAt=(h:{x:number,z:number},[x,z]:Spot):Spot=>[h.x-Math.sign(h.x)*.8+x,h.z+z]
/** People step over it. Pets go round. */
export function nearYardFence(x:number,z:number,width:number){
 return homeSites.some(h=>Math.abs(x-h.x)<12+width&&Math.abs(z-h.z-8)<7+width&&yardFences.some(run=>run.slice(1).some((p,i)=>{
  const [a,b]=fenceAt(h,run[i]!),[u,v]=fenceAt(h,p),dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<width&&!nearHomeRoad(a+t*dx,b+t*dz,1.7)
 })))
}
