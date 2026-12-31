import type {Mason} from '../../sky/landmarks/mason.ts'
import type {Dock} from './frame.ts'

/** A floor of cut stones, two or three to a course, joints never in line. */
export function courses(k:Mason,d:Dock,{stones,step,deep,cap,wide=3.66}:{stones:readonly number[],step:number,deep:number,cap:number,wide?:number}){
 const n=Math.ceil(d.length/step),run=d.length/n
 for(let i=0;i<n;i++){
  const cuts=i%2?[-.5,-.14+.1*k.roll(),.5]:[-.5,-.24+.1*k.roll(),.16+.1*k.roll(),.5]
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1]!*wide,b=cuts[j]!*wide,sunk=.012*k.roll()
   k.as({cap:k.roll()>.7?cap+.4:cap},()=>k.block(k.pick(stones),(a+b)/2,-deep-sunk,(i+.5)*run,b-a-.035,deep,run-.035,{},.045))
  }
 }
}
