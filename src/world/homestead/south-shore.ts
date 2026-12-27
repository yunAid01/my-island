import {smooth} from '../smooth.ts'

// Two headlands wrap round the harbour. Leave the pier, ship, swim club
// and the end of the fishing jetty in open water. Coordinates in metres.
function oval(x:number,z:number,a:number,b:number,w:number,d:number){
 return (1-Math.hypot((x-a)/w,(z-b)/d))*Math.min(w,d)
}
export function southGap(x:number,z:number){
 if(z<46||Math.abs(x)<22)return -99
 const land=x<0?Math.max(
  oval(x,z,-54,79,13,28),oval(x,z,-69,108,21,33),
  oval(x,z,-96,145,51,25),oval(x,z,-60,151,21,18),oval(x,z,-127,142,23,16)
 ):Math.max(
  oval(x,z,80,107,10,25),oval(x,z,87,121,12,16),oval(x,z,95,131,19,20),
  oval(x,z,109,149,48,24),oval(x,z,67,149,21,17)
 )
 return land+1.6*Math.sin(.17*x+.08*z)+1.1*Math.cos(.25*z-.08*x)
}
export function southShore(x:number,z:number,h:number){
 const gap=southGap(x,z)
 if(gap< -10)return h
 const beach=-.42*smooth(9,4,gap)-.28*smooth(4,0,gap)-2.3*smooth(0,-10,gap)
 return Math.max(h,beach)
}
