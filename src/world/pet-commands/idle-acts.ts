import type {DanceStep} from '../quests/dance.ts'
import {still,type Act} from './acts.ts'
import {gagAct} from './idle-gags.ts'
import type {Part} from './idle-plan.ts'

type Point={x:number,z:number}
const {sin,cos,abs,max,PI}=Math
const ramp=(v:number)=>{const u=max(0,Math.min(1,v));return u*u*(3-2*u)}
/** When everyone has walked over, and when they stop to look for something new. */
export const ready=2.6,over=12.8
/** Asleep on the back, chin on the chest, so the face still shows. */
export const breathe=(u:number,index:number,rest:Partial<DanceStep>={})=>still(.12,.1,{bob:.03*sin(u*1.9+index),nod:.72,...rest})

// Round and round; now and then the chaser taps the runner and they swap.
function tag(u:number,{turn,index,count}:Part){
 const lap=3.3,n=Math.floor(max(0,u-ready)/lap),v=max(0,u-ready)-n*lap,run=ramp(v/.35)*.18+max(0,Math.min(v,2.5)-.18)
 const whole=2.32*2.35,angle=turn+(n%2?whole:0)+(n%2?-1:1)*run*2.35
 return {angle:angle+index*(count>2?1.05:1.15),far:count>2?1.15:1,run:u<ready||v<2.5,tap:max(0,(v-2.5)/(lap-2.5))}
}
/** One pet's part of a shared game, `u` seconds into it. `settled` is how long it has been in place. */
export function idleAct(part:Part,pos:Point,u:number,settled:number):Act{
 const {centre,turn,index,count,what}=part
 const act:Act={...centre,yaw:0,run:false,roll:0,hop:0,speed:2.6}
 const on=(angle:number,far:number)=>({x:centre.x+far*sin(angle),z:centre.z+far*cos(angle),yaw:angle+PI})
 const own=turn+index*2*PI/count,row=index-(count-1)/2,late=u-ready
 switch(what){
  case 'tag':{
   const {angle,far,run,tap}=tag(Math.min(u,over),part),joy=sin(PI*Math.min(1,tap*1.4))
   return {...act,...on(angle,far),run,lead:true,speed:3.4,hop:run?.13*max(0,sin(u*9+index*2)):0,
    pose:still(.3+1.7*joy,.3+.5*joy,{hop:.3*abs(sin(tap*2*PI)),nod:.12*joy})}
  }
  case 'pat':{
   // Paw to paw by turns; the one who got patted wobbles back.
   const beat=late*1.5,mine=Math.floor(beat)%count===index&&late>0,v=mine?sin(PI*(beat%1)):0,hit=!mine&&late>0?sin(PI*(beat%1))**4:0
   const pose=still(.25,.15+1.15*v,{nod:.16*v-.12*hit,lean:.13*hit*(index%2?1:-1),bob:-.06*hit,hop:.12*hit})
   pose.limbs[1].open+=.5*v
   return {...act,...on(own,count>2?.66:.53),pose}
  }
  case 'tumble':{
   const length=3.4,v=(max(0,late)%length)/length,fresh=late>0&&u<over&&settled>=v*length
   const go=fresh?ramp(v*2.3)*ramp((1-v)*2.3):0,way=index%2?-1:1
   return {...act,x:centre.x+way*(1.05*go-.5),z:centre.z+row*(count>2?.95:1.1),roll:-way*2*PI*go,speed:5,pose:still(.35,.7,{bob:-.05*go})}
  }
  case 'ring':{
   // Holding paws in a circle, one way and then the other.
   const angle=own+1.5*sin(max(0,late)*.75),skip=abs(sin(max(0,late)*4.5))
   return {...act,...on(angle,count>2?.74:.6),pose:still(.75,1.15,{hop:.13*skip,nod:.08*skip})}
  }
  case 'nap':{
   const down=ramp((late-index*.35)/.8)*ramp((over+index*.2-u)/.5)
   return {...act,x:centre.x+row*1.02,z:centre.z,lie:down,asleep:down>.6,pose:down>.6?breathe(u,index):yawn(late-index*.35+.7)}
  }
  default:return gagAct(what,act,pos,u,settled)
 }
}
export function yawn(age:number){
 const v=sin(PI*max(0,Math.min(1,age/1.1)))
 return still(.2+2.1*v,.2,{nod:-.32*v,bob:.05*v})
}
