import {smooth} from '../smooth.ts'
// The three neighbours moved down together: stone terraces above the beach,
// west of the harbour station. Order is their saved address order.
export const hamletLots=[[-21,83.2],[-30.6,78.6],[-39,72.4]] as const
export const terrace={half:4.1,back:3.4,front:6.4,y:-.28} as const
const path=[[-39,77.2],[-35,81],[-30.6,83.6],[-25.8,86]] as const
// 1 on a terrace, fading out over its bank. Behind it the ground is filled up
// towards the railway, so that no hollow is left between the two.
export function hamletGrade(x:number,z:number){
 if(x<-52||x>-8||z<54||z>104)return 0
 let most=0
 for(const [a,b] of hamletLots){
  const u=Math.max(0,Math.abs(x-a)-terrace.half)*.9,v=Math.max(0,(b-terrace.back-z)*.2,z-b-terrace.front)
  if(u<2&&v<2)most=Math.max(most,smooth(2,.25,Math.hypot(u,v)))
 }
 // The path between two terraces stays on firm ground as well.
 for(const [i,[a,b]] of path.slice(1).entries()){
  const [c,d]=path[i]!,e=a-c,f=b-d,k=Math.max(0,Math.min(1,((x-c)*e+(z-d)*f)/(e*e+f*f))),off=Math.max(0,Math.hypot(x-c-k*e,z-d-k*f)-2.3)*.7
  if(off<2)most=Math.max(most,smooth(2,.25,off))
 }
 return most
}
