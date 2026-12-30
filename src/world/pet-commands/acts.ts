import {danceStep,type DanceStep} from '../quests/dance.ts'
import type {Floor} from '../park/parade.ts'
import {petCommands,type PetCommand} from './data.ts'

type Point={x:number,z:number}
export type Owner=Point&{yaw:number}
export type Order={command:PetCommand,start:number,x:number,z:number}
/** Where one pet should be and what it does there. `roll` tips the whole animal
 * around its tummy, `hop` lifts it mid-run; everything else is an ordinary
 * step the rigs already know. Runners make room for each other, except for the one in the `lead`.
 * `lie` lays the pet on its back, from 0 to 1. */
export type Act=Point&{yaw:number,run:boolean,roll:number,hop:number,speed?:number,lead?:boolean,lie?:number,asleep?:boolean,pose?:DanceStep}
const {sin,cos,PI}=Math,tau=2*PI
const ramp=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)}
export const still=(open:number,reach:number,rest:Partial<DanceStep>={}):DanceStep=>{
 const limb=()=>({open,reach,out:0,lift:0,kick:0})
 return {spin:0,turn:0,lean:0,shift:0,hop:0,bob:0,nod:0,limbs:[limb(),limb()],...rest}
}

// Standing orders end when their owner strolls off; a romp follows along further.
export function finished(order:Order,owner:Point,now:number){
 const age=now-order.start
 return age<0||age>=petCommands[order.command].seconds||
  Math.hypot(owner.x-order.x,owner.z-order.z)>(order.command==='play'?7:1.7)
}
function row(owner:Owner,index:number,floor:Floor,people:readonly Point[]):Point|undefined{
 // Alternate sides, so the owner stands in the middle of the line. A wall or
 // a friend standing there just moves the line on to the next free place.
 for(let k=0;k<14;k++){
  const across=(k%2?1:-1)*(1.25+Math.floor(k/2)*1.08)
  const place={x:owner.x+across*cos(owner.yaw),z:owner.z-across*sin(owner.yaw)}
  if(reachable(place,floor)&&people.every(p=>Math.hypot(p.x-place.x,p.z-place.z)>=1)&&!index--)return place
 }
}
/** Runners go round people instead of through them. */
export function aside(p:Point,people:readonly Point[],floor:Floor,gap=.95){
 for(const q of people){
  const d=Math.hypot(p.x-q.x,p.z-q.z)
  if(d>=gap||d<.01)continue
  const to={x:q.x+(p.x-q.x)/d*gap,z:q.z+(p.z-q.z)/d*gap}
  if(reachable(to,floor))Object.assign(p,to)
 }
}
function romp(owner:Point,index:number,age:number):Point{
 // One lane each: neighbours run in opposite directions without colliding.
 const lane=1.75+index*.6,way=index%2?1:-1
 const a=index*2.4+way*age*3.5/lane+.35*sin(age*1.3+index)
 const r=lane+.2*sin(age*2.1+index*1.7)
 return {x:owner.x+r*sin(a),z:owner.z+r*cos(a)}
}
const reachable=(p:Point,floor:Floor)=>floor(p.x,p.z)!==null

/** `spot` is where the pet stood when it was told; `settled` is the time since
 * it reached its place, so nobody bows while still running. */
export function petAct(order:Order,owner:Owner,spot:Point,index:number,now:number,settled:number,floor:Floor,people:readonly Point[]=[]):Act{
 const age=now-order.start,late=age-index*.13,toOwner=Math.atan2(owner.x-spot.x,owner.z-spot.z)
 const act:Act={...spot,yaw:toOwner,run:false,roll:0,hop:0}
 const length=petCommands[order.command].seconds
 switch(order.command){
  case 'attention':{
   Object.assign(act,row(owner,index,floor,people))
   const snap=sin(PI*ramp(settled/.28))
   return {...act,yaw:owner.yaw,pose:still(.04,-.3,{hop:.12*snap,bob:.05,nod:-.06})}
  }
  case 'sit':{
   const down=ramp(settled/.4)
   const pose=still(.3,.5*down,{bob:-.34*down,nod:.1*sin(age*1.6+index)*down})
   for(const limb of pose.limbs)limb.kick=.36*down
   return {...act,pose}
  }
  case 'hello':{
   const u=late/(length-.6),bow=ramp(u/.2)*ramp((.55-u)/.2),wave=ramp((u-.5)/.12)*ramp((1-u)/.12)
   const pose=still(.2,.1,{nod:.62*bow,bob:-.12*bow,lean:.05*wave})
   pose.limbs[1].open+=wave*(2.1+.42*sin(late*15))
   return {...act,pose}
  }
  case 'spin':{
   const u=ramp(late/(length-.7))
   return {...act,yaw:0,pose:still(.2+1.1*sin(PI*u),.2,{spin:2*tau*u,hop:.1*Math.abs(sin(3*PI*u))})}
  }
  case 'jump':{
   const u=Math.max(0,Math.min(1,late/(length-.6))),beat=u*3%1,air=u<1?4*beat*(1-beat):0
   return {...act,yaw:0,pose:still(.25+1.9*air,.2,{hop:.62*air,bob:-.1*(1-air)*(u>0&&u<1?1:0)})}
  }
  case 'roll':{
   // Over to one side and back again.
   const u=age/(length-.2),turns=u<.5?ramp(u*2):ramp(2-u*2)
   const to={x:spot.x+1.1*turns,z:spot.z}
   return {...act,...(reachable(to,floor)?to:spot),yaw:0,roll:-tau*turns,pose:still(.35,.7,{bob:-.05})}
  }
  case 'dance':return {...act,yaw:0,pose:danceStep(index%2?'dance':'disco',age,index)}
  case 'play':{
   const place=romp(owner,index,age),skip=age*1.9+index*.37,hop=Math.max(0,sin(skip*tau))*(sin(age*.9+index*2)>.1?1:0)
   return {...act,...(reachable(place,floor)?place:{}),run:true,hop:.3*hop}
  }
  default:return act
 }
}
