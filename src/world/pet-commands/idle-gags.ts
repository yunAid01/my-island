import {still,type Act} from './acts.ts'
import {breathe,over,ready,yawn} from './idle-acts.ts'
import type {Gag} from './idle-plan.ts'

type Point={x:number,z:number}
const {sin,cos,abs,max,min,floor,PI}=Math
const ramp=(v:number)=>{const u=max(0,min(1,v));return u*u*(3-2*u)}

/** Boksul's nap, in seconds of the stretch: pull out the blanket, lie down, be covered, throw it off. */
export const bed={pull:3.4,down:4.3,cover:4.9,off:12.3}
/** The little dragon breathes in, blows, and only smoke comes out. */
const puffs=[4.3,8.9]
/** Seconds since the last puff began, from `early` seconds before it. */
export const puffAge=(u:number,early=0)=>u-(puffs.filter(p=>u>=p-early).at(-1)??99)
const since=(u:number,every:number)=>u<ready?-1:(u-ready)%every

export function gagAct(gag:Gag,act:Act,pos:Point,u:number,settled:number):Act{
 switch(gag){
  case 'blanket':{
   if(u<bed.pull)return {...act,pose:yawn(u-ready+.2)}
   const down=ramp((u-bed.down)/.7)*ramp((bed.off+.35-u)/.4),up=sin(PI*ramp((u-bed.pull)/(bed.cover-bed.pull)))
   if(u>bed.off+.5)return {...act,pose:yawn(u-bed.off-.5)}
   return {...act,lie:down,asleep:down>.8,pose:down>.8?breathe(u,0):still(.4+1.9*up,.4,{nod:-.15*up})}
  }
  case 'dizzy':{
   // After his own tail, faster and faster, until the world turns by itself.
   const v=max(0,u-ready)
   if(v<4.4){
    const a=.9*v*v+1.2*v
    return {...act,x:act.x+.4*sin(a),z:act.z+.4*cos(a),run:true,lead:true,speed:4.4}
   }
   const w=v-4.4,sway=ramp((3.4-w)/2)*ramp(w/.2),sit=ramp((w-3)/.4)
   const pose=still(.3+.5*sway,.3+.3*sit,{lean:.26*sway*sin(w*4.6),shift:.16*sway*sin(w*4.6+.6),nod:.16*sway*cos(w*4.6),bob:-.32*sit})
   for(const limb of pose.limbs)limb.kick=.34*sit
   return {...act,pose}
  }
  case 'sneeze':{
   const v=since(u,4.7),breath=ramp(v/.9)*ramp((1.3-v)/.12),blow=v>1.25?max(0,1-(v-1.25)/.45):0,shake=ramp((v-1.9)/.2)*ramp((2.8-v)/.3)
   return {...act,z:act.z-.34*ramp((v-1.25)/.2)*ramp((4.2-v)/.6),speed:5,
    pose:still(.2+.6*breath+.9*blow,.2,{nod:-.42*breath+.62*blow,bob:.06*breath-.1*blow,hop:.34*sin(PI*min(1,max(0,v-1.25)/.42)),turn:.3*shake*sin(v*22)})}
  }
  case 'puff':{
   const v=puffAge(u,1.3),breath=ramp((v+1.3)/1)*ramp(-v/.12+1),blow=v>=0?ramp(v/.08)*ramp((.7-v)/.4):0,oh=sin(PI*max(0,min(1,(v-.75)/.45)))
   return {...act,yaw:.35,pose:still(.2+.7*breath+1.8*oh,.2+.3*blow,{nod:-.34*breath+.34*blow-.15*oh,bob:.05*breath-.08*blow,hop:.36*oh})}
  }
  case 'zoomies':{
   const v=max(0,u-ready)
   if(v<5.6){
    // Out of nowhere, full speed, with one sudden change of mind.
    const a=3.6*(v<2.9?v:5.8-v)
    return {...act,x:act.x+1.2*sin(a),z:act.z+1.2*cos(a),run:true,lead:true,speed:v?5.2:2.6,hop:.14*max(0,sin(v*11))}
   }
   const pant=sin(u*11)
   return {...act,pose:still(.3,.3,{bob:-.12+.035*pant,nod:.05*pant})}
  }
  case 'yap':{
   const v=since(u,3.6),k=floor(v/.5),b=v>=0&&k<3?(v%.5)/.5:0,jump=abs(sin(PI*b))
   return {...act,z:act.z-.16*min(3,max(0,k+b))*ramp((3.3-v)/.5),speed:4,pose:still(.25+.8*jump,.25,{hop:.24*jump,nod:-.2*jump,bob:-.05*(1-jump)})}
  }
 }
}
