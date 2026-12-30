import {expressGate,expressRail} from '../../world/homestead/west-express.ts'
import type {Joiner} from '../parts/house-kit.ts'

// Open diamond mesh between the canopy and portal, fixed to both deck curbs.
// Keep the train and the station entrance visible through the steelwork.
export function expressFence(k:Joiner){
 const start=8.5,end=expressGate.run-expressGate.depth/2
 const panels=Math.ceil((end-start)/2.7),width=(end-start)/panels
 const steel=0x285658,wire=0x4f7975,brass=0xe3ae58
 const bottom=.62,top=1.86,h=top-bottom
 for(const side of [-1,1]){
  const z=expressRail.center+side*(expressRail.half-.08)
  for(let i=0;i<=panels;i++){
   const x=start+i*width
   k.box(steel,x,1.17,z,.12,1.5,.12)
   k.box(steel,x,.55,z,.21,.26,.17)
   k.box(brass,x,1.96,z,.16,.1,.16,undefined,.02)
   if(i===panels)continue
   for(const y of [bottom,top])k.box(steel,x+width/2,y,z,width,.095,.085)
   k.box(brass,x+width/2,top+.053,z,width,.026,.06)
   // Clip each diagonal to the panel so there are no loose wire ends.
   for(let j=-3;j<8;j++){
    const a=Math.max(0,j),b=Math.min(8,j+4)
    const dx=(b-a)*width/8,dy=(b-a)*h/4
    for(const s of [-1,1]){
     const y=(top+bottom)/2+s*h*((a+b-2*j)/8-.5)
     k.box(wire,x+(a+b)*width/16,y,z,Math.hypot(dx,dy),.027,.024,{rz:s*Math.atan2(dy,dx)})
    }
   }
  }
 }
}
