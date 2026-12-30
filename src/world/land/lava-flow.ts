import {height} from './terrain.ts'
import {spanFor} from './scale.ts'

const span=spanFor('lava')
export type Footing={x:number,z:number,w:number,d:number}
// Rock that people have built on has long since cooled. 1 under a house,
// fading out a few metres from its walls.
export function cooled(lots:readonly Footing[],wx:number,wz:number){
 let c=0
 for(const p of lots){
  const gap=Math.hypot(Math.max(0,Math.abs(wx-p.x)-p.w),Math.max(0,Math.abs(wz-p.z)-p.d))
  c=Math.max(c,1-gap/4.5)
 }
 return c
}
// Where the volcano is molten, shared by the ground shader's course, the roads
// that must keep away from it and the stone bridges that carry them across.
// Positive inside the crater or a channel, in terrain units.
export function lavaFlow(seed:number,wx:number,wz:number,lots:readonly Footing[]=[]){
 const x=wx/span,z=wz/span,r=Math.hypot(x,z+2),y=height('lava',x,z,seed)
 const seam=Math.abs(Math.sin(Math.atan2(z+2,x)*3+.37*Math.sin(y*1.7)))
 const channel=Math.min((.123-seam)*r*.34,(y-.37)*.6,(10.6-r)*.12)
 return Math.max(1.56-r,channel<-.3?channel:channel-.7*cooled(lots,wx,wz))
}
// The cone's steep shoulder: nobody would lay a road along the crater lip.
export const craterReach=2.75*span
export const craterDistance=(wx:number,wz:number)=>Math.hypot(wx,wz+2*span)
