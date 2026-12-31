import {legGap} from '../land/near.ts'
import {smooth} from '../smooth.ts'
// Two neighbours live on stone terraces above the beach, west of the harbour
// station. The first moved out to the lawn by the road to the south-west when
// the bus terminal came; the ground of the old terrace stays as it was.
// Order is their saved address order.
export const terraces=[[-21,83.2],[-30.6,78.6],[-39,72.4]] as const
export const hamletLots=[[-69,80.4],terraces[1],terraces[2]] as const
export const lawnWalk=[[-69,84.9],[-76,84.9]] as const
export const terrace={half:4.1,back:3.4,front:6.4,y:-.28} as const
const path=[[-39,77.2],[-35,81],[-30.6,83.6],[-25.8,86]] as const
// 1 on a terrace, fading out over its bank. Behind it the ground is filled up
// towards the railway, so that no hollow is left between the two.
export function hamletGrade(x:number,z:number){
 if(x<-52||x>-8||z<54||z>104)return 0
 let most=0
 for(const [a,b] of terraces){
  const u=Math.max(0,Math.abs(x-a)-terrace.half)*.9,v=Math.max(0,(b-terrace.back-z)*.2,z-b-terrace.front)
  if(u<2&&v<2)most=Math.max(most,smooth(2,.25,Math.hypot(u,v)))
 }
 // The path between two terraces stays on firm ground as well.
 for(const [i,[a,b]] of path.slice(1).entries()){
  const [c,d]=path[i]!,off=Math.max(0,legGap(x,z,c,d,a,b)-2.3)*.7
  if(off<2)most=Math.max(most,smooth(2,.25,off))
 }
 return most
}
