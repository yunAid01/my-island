import {smooth} from '../smooth.ts'

// New ground won from the sea east of the harbour station: a lawn wide enough
// for two rows of friends' houses, and a green causeway that leads to it from
// the beach by the pier. World metres.
const lots=[{x:48.4,z:83.6,w:17.6,d:7.6},{x:51.9,z:92.2,w:16.7,d:6.2}] as const
export const greenLanes=[
 [[14.8,90],[19,88.9],[28,85.9],[33,83.8],[36,83.2],[65,83.2]],
 [[35.8,83.3],[36.9,91],[38.8,96.2],[66.6,96.2]]
] as const
const causeway=[[14.6,90.1],[19,88.9],[28,85.9],[34,83.8]] as const
// A wooden jetty off the sea wall. The planks are level with the lawn.
export const jetty={x:61.6,half:1.35,back:97.6,front:106.4} as const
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
 if(x<10||x>74||z<70||z>101)return 0
 let most=smooth(3.6,.3,outside(x,z))
 // Behind the first row the ground is filled up to the railway bank.
 if(x>30&&x<66&&z<80)most=Math.max(most,smooth(3.6,.3,Math.hypot(Math.max(0,33-x,x-63),Math.max(0,77-z)*.45)))
 for(const [i,[a,b]] of causeway.slice(1).entries()){
  const [c,d]=causeway[i]!,e=a-c,f=b-d,k=Math.max(0,Math.min(1,((x-c)*e+(z-d)*f)/(e*e+f*f)))
  most=Math.max(most,smooth(3.4,1.5,Math.hypot(x-c-k*e,z-d-k*f)))
 }
 return most
}
