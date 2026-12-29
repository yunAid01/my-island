import {smooth} from '../smooth.ts'

// New ground won from the sea east of the harbour station: a lawn wide enough
// for two rows of friends' houses, and a green causeway that leads to it from
// the beach by the pier. World metres.
const lots=[{x:52.4,z:83.6,w:21.6,d:7.6},{x:57.2,z:93.8,w:22,d:8.4}] as const
export const greenLanes=[
 [[14.2,93],[19,91.35],[28,87.8],[33,85.7],[36,83.2],[71.8,83.2]],
 [[35.8,83.3],[36.7,92.4],[39.2,100],[77.4,100],[85.5,100.3]]
] as const
const causeway=greenLanes[0].slice(0,4)
// A wooden jetty off the sea wall. The planks are level with the lawn.
export const jetty={x:68.6,half:1.35,back:101.4,front:110.2} as const
export const onJetty=(x:number,z:number)=>Math.abs(x-jetty.x)<jetty.half&&z>jetty.back&&z<jetty.front
// Metres outside the lawn, with a shore that is not drawn by a ruler.
export function outside(x:number,z:number){
 const wave=.55*Math.sin(x*.41+z*.2)+.35*Math.sin(z*.63-x*.17)
 let d=99
 for(const l of lots){
  const u=Math.abs(x-l.x)-l.w+4,v=Math.abs(z-l.z)-l.d+4
  d=Math.min(d,Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(0,Math.max(u,v))-4)
 }
 return d+wave
}
// 1 on the lawn, fading out over its bank and into the beach.
export function greenGrade(x:number,z:number){
 if(x<10||x>84||z<70||z>107)return 0
 let most=smooth(3.6,.3,outside(x,z))
 // Behind the first row the ground is filled up to the railway bank.
 if(x>30&&x<74&&z<80)most=Math.max(most,smooth(3.6,.3,Math.hypot(Math.max(0,33-x,x-71),Math.max(0,77-z)*.45)))
 for(const [i,[a,b]] of causeway.slice(1).entries()){
  const [c,d]=causeway[i]!,e=a-c,f=b-d,k=Math.max(0,Math.min(1,((x-c)*e+(z-d)*f)/(e*e+f*f)))
  most=Math.max(most,smooth(3.4,1.5,Math.hypot(x-c-k*e,z-d-k*f)))
 }
 return most
}
// Fruit trees at the corners of the lawn. Trunks are solid like any other.
export const greenTrees=[[41.8,77],[52.6,77],[63.4,77],[73,79.6],[38,88.6],[47.6,90.6],[69.2,90.6]] as const
export const greenTreeBlocked=(x:number,z:number)=>z>74&&z<94&&x>36&&greenTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.8)
