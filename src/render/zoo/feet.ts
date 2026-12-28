import * as T from 'three'
import type {Plan} from './plan.ts'

export type Ground=(x:number,z:number)=>number
type Step={at:T.Vector3,from:T.Vector3,u:number,idle:boolean,ground:number}
const home=new T.Vector3(),land=new T.Vector3()
export type Body={x:number,z:number,yaw:number,y:number,size:number,speed:number,spin:number}
/**
 * Feet that stay where they are put. A foot on the ground never slides: the
 * body moves over it until its turn comes, then it swings to where the hip
 * will be. A standing animal takes a small step when it has turned too far.
 */
export function feet(plan:Plan,ground:Ground){
 const {gait}=plan,steps:Step[]=plan.legs.map(()=>({at:new T.Vector3(),from:new T.Vector3(),u:1,idle:false,ground:0}));let phase=0
 const under=(i:number,b:Body,out:T.Vector3)=>{const [x,,z]=plan.legs[i]!.foot,s=Math.sin(b.yaw),c=Math.cos(b.yaw);return out.set(b.x+(x*c+z*s)*b.size,0,b.z+(z*c-x*s)*b.size)}
 return {steps,get phase(){return phase},
  plant(b:Body){steps.forEach((s,i)=>{under(i,b,s.at);s.at.y=s.ground=ground(s.at.x,s.at.z);s.u=1})},
  step(b:Body,dt:number,hold:boolean){
   const run=b.speed>gait.pace*b.size*1.8,duty=run?.44:gait.duty,going=b.speed>.04,stride=gait.stride*b.size*(run?1.9:.55+.45*Math.min(1,b.speed/(gait.pace*b.size))),beat=b.speed/stride
   phase=(phase+beat*dt)%1
   steps.forEach((s,i)=>{
    const two=steps.length<4,offset=run&&!two?[0,.5,.5,0][i]!:plan.legs[i]!.offset,turn=(phase+offset)%1
    if(s.u>=1){
     const far=under(i,b,home).setY(s.at.y).distanceTo(s.at),loose=!hold&&!going&&far>.1*gait.stride*b.size&&steps.every(o=>o.u>=1)
     if(going&&turn>=duty&&turn<duty+(1-duty)*.6||loose){s.u=0;s.idle=loose;s.from.copy(s.at);under(i,b,land);s.ground=ground(land.x,land.z)}
    }
    if(s.u<1){
     s.u=Math.min(1,s.u+dt*(s.idle||!going?2.6:beat/(1-duty)))
     // Aim for where the hip will be, plus half of what the body covers before the next step.
     const ahead=going?b.speed*((1-s.u)*(1-duty)+duty/2)/Math.max(beat,.01):0,yaw=b.yaw+b.spin*(1-s.u)*.4
     under(i,b,land);land.x+=Math.sin(yaw)*ahead;land.z+=Math.cos(yaw)*ahead
     if(s.u>=1)s.ground=ground(land.x,land.z)
     const k=s.u*s.u*(3-2*s.u);s.at.lerpVectors(s.from,land,k);s.at.y=s.from.y+(s.ground-s.from.y)*k+gait.lift*b.size*(run?1.7:s.idle?.7:1)*Math.sin(Math.PI*s.u)
    }
   })
  }
 }
}
