import {smooth} from '../smooth.ts'

// World metres. Carry the old village lawn out past the new loop without
// moving the harbour, hill, or the seed coordinates of the original habitat.
function oval(x:number,z:number,a:number,b:number,w:number,d:number){
 return (1-Math.hypot((x-a)/w,(z-b)/d))*Math.min(w,d)
}
export const meadowPool=(x:number,z:number)=>oval(x,z,-80,.9*Math.sin(x*.31),17,6)
export function meadowGap(x:number,z:number){
 if(Math.abs(x)<22||Math.abs(z)>110)return -99
 const land=x<0?Math.max(
  oval(x,z,-70,3,48,85),oval(x,z,-56,10,32,73)
 ):Math.max(
  oval(x,z,79,3,55,85),oval(x,z,66,18,39,67)
 )
 const edge=land+1.6*Math.sin(.17*x+.08*z)+1.1*Math.cos(.25*z-.08*x)
 if(x>0)return Math.min(edge,z+68+4*smooth(80,62,x))
 // Leave a pool in the former channel for casts, with grass on either bank.
 const pool=meadowPool(x,z)
 return Math.min(edge,z+65.6+4.4*smooth(-73,-65,x),-pool*1.6)
}
export function meadowShore(x:number,z:number,h:number){
 const gap=meadowGap(x,z)
 if(gap< -10)return h
 const beach=-.42*smooth(9,4,gap)-.28*smooth(4,0,gap)-2.3*smooth(0,-10,gap)
 return Math.max(h,beach)
}
