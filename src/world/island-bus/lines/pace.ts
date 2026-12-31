import {gateShut} from '../../island-rail/timetable.ts'
import {railScale} from '../../island-rail/size.ts'
import {onSlope} from '../../homestead/hill-slope.ts'
import {busLength} from '../lane.ts'
import type {Course} from './course.ts'

// How a trip feels: doors, a gentle pull, an even pace, slow among the houses,
// over the rails and round every corner.
export const doors=1.7,cruise=13,open=11.5,village=8,square=5.5,rails=4.5,pull=4.2,brake=3.4
export type Trip={d:number,v:number,wait:number}
export const newTrip=(wait=doors):Trip=>({d:0,v:0,wait})
const step=.5
function local(x:number,z:number){
 if(Math.hypot(x,z+6)<34&&z<34)return square
 if(onSlope(x,z,2)||Math.abs(x)<44&&z>-46&&z<100||z<-94&&x<20)return village
 return Math.abs(x)>112?cruise:open
}
/** The pace allowed at every sample, the brakes already reckoned with. */
export function paceAlong(at:Float32Array,n:number,gates:readonly number[]){
 const v=new Float32Array(n),head=(k:number)=>Math.atan2(at[k*3+3]!-at[k*3]!,at[k*3+5]!-at[k*3+2]!)
 for(let k=0;k<n;k++){
  const a=Math.max(0,k-4),b=Math.min(n-2,k+4),turn=head(b)-head(a),bend=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))/((b-a)*step)
  v[k]=Math.min(local(at[k*3]!,at[k*3+2]!),Math.sqrt(3.4/Math.max(1e-3,bend)),gates.some(d=>Math.abs(k*step-d)<5)?rails:99)
 }
 v[n-1]=.15
 for(let k=n-2;k>=0;k--)v[k]=Math.min(v[k]!,Math.sqrt(v[k+1]!**2+2*brake*step))
 return v
}
export function paceAt(c:Course,d:number){
 const f=Math.max(0,Math.min(c.pace.length-1.001,d/step)),k=Math.floor(f)
 return Math.max(.15,c.pace[k]!+(c.pace[k+1]!-c.pace[k]!)*(f-k))
}
export const arrived=(c:Course,t:Trip)=>t.d>=c.total-.02
/** `clear` is free road in metres, `halt` the metres to a stop it calls at. */
export function drive(c:Course,t:Trip,seconds:number,clear=Infinity,halt=Infinity):Trip{
 let {d,v,wait}=t,left=Math.min(1,Math.max(0,seconds))
 if(wait>0){const w=Math.min(wait,left);wait-=w;left-=w}
 while(left>1e-6){
  const h=Math.min(1/60,left);left-=h
  v=Math.min(v+pull*h,paceAt(c,d),Math.sqrt(14*Math.max(0,clear)),Math.sqrt(2*brake*Math.max(0,halt))+(halt>.02?.12:0))
  d=Math.min(c.total,d+Math.min(v*h,Math.max(0,halt)));clear-=v*h;halt-=v*h
 }
 return {d,v,wait}
}
// A bus waits in front of the arms of a level crossing, and only sets out over
// the rails when it will have left them before the arms begin to fall.
const arms=2.35*railScale+.55
export function gateAhead(c:Course,{d,v}:Trip,clock:number|undefined){
 if(clock===undefined)return Infinity
 for(const g of c.gates){
  const left=g.d-arms-busLength/2-d
  if(left<-.35||left>32)continue
  const over=(g.d+arms+busLength/2-d)/Math.max(v,4)
  for(let t=0;t<over+.5;t+=.5)if(gateShut(g.i,clock+t)>0)return Math.max(0,left)
 }
 return Infinity
}
