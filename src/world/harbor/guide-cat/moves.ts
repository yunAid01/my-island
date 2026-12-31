import {eased} from '../../smooth.ts'
import {still,type Pose} from './pose.ts'

const {sin,cos,PI,max,min}=Math
/** Rises over `a` seconds, holds, and is back at nothing by `end`. */
export const hold=(s:number,start:number,a:number,end:number,b=a)=>eased((s-start)/a)*(1-eased((s-end+b)/b))
/** Height of a jump between two moments: the arc of anything thrown. */
export const leap=(s:number,start:number,end:number,height:number)=>{
 const u=(s-start)/(end-start)
 return u>0&&u<1?4*height*u*(1-u):0
}
type Move={length:number,pose:(p:Pose,s:number)=>void}

/** Rump down, front legs straight. */
export function sit(p:Pose,k:number){
 p.nose-=.46*k;p.seat-=.4*k;p.tailX+=.38*k;p.soft+=.09*k
 for(const i of [0,1] as const){p.paws[i].len+=.78*k;p.paws[i].z-=.2*k}
 for(const i of [2,3] as const){p.paws[i].z+=.46*k;p.paws[i].x+=(i===2?-.13:.13)*k;p.paws[i].len-=.4*k}
}
/** A front paw held up against the face or chest. */
export function lift(p:Pose,i:0|1,k:number,x:number,y:number,z=.18,rx=-1.4){
 const q=p.paws[i],side=i?1:-1
 q.up=max(q.up,k);q.x+=side*x*k;q.y+=y*k;q.z+=(z+.14)*k-(q.z)*k;q.rx+=rx*k;q.len*=1-k
}
const looking:Move={length:7.5,pose(p,s){
 const k=hold(s,0,.7,7.5)
 sit(p,k)
 p.look+=k*(.42*hold(s,1.2,.5,3.2)-.42*hold(s,3.6,.5,5.8))
 p.tailY+=.45*k*sin(s*1.9);p.ear+=.3*k*max(0,sin(s*2.6))**12
}}
const washing:Move={length:8.4,pose(p,s){
 sit(p,hold(s,0,.7,8.4))
 for(const i of [1,0] as const){
  const from=i?.7:4.2,k=hold(s,from,.4,from+3.3),rub=sin(s*6.4)
  lift(p,i,k,-.1+.07*cos(s*6.4),.3+.12*rub)
  p.nose+=k*(.16+.07*rub);p.lean+=(i?-1:1)*.1*k;p.shut=max(p.shut,k)
 }
}}
const stretching:Move={length:5.4,pose(p,s){
 // Chest down, rump up, then each hind leg in turn.
 const a=hold(s,0,.8,3,.7),b=hold(s,2.9,.4,4.1),c=hold(s,4,.4,5.2)
 p.nose+=.36*a-.1*(b+c);p.seat+=.42*a;p.tailX-=.3*a;p.ear+=.35*a;p.shut=hold(s,.6,.3,2.6)
 for(const i of [0,1] as const){p.paws[i].z+=.2*a+.02*a*sin(s*9);p.paws[i].x+=(i?.05:-.05)*a}
 for(const i of [2,3] as const){
  const k=i===2?b:c,q=p.paws[i]
  q.len+=1.15*a;q.z-=.24*k;q.y+=.07*k+.02*k*sin(s*26);q.rx+=.7*k
 }
}}
const scratching:Move={length:5,pose(p,s){
 const k=hold(s,0,.6,5),rub=hold(s,.6,.35,4.3),q=p.paws[3]
 sit(p,k)
 p.lean-=.2*rub;p.shut=rub;p.ear+=.35*rub+.12*rub*sin(s*40)
 q.up=rub;q.len*=1-rub;q.x+=.02*rub;q.y+=(.44+.05*sin(s*40))*rub;q.z+=(.36+.05*cos(s*40))*rub;q.rz+=rub
}}
const napping:Move={length:16,pose(p,s){
 const k=hold(s,0,1.1,16,.9),deep=hold(s,2.6,1,15.2,.5),breath=.5-.5*cos((s-2.6)*PI/2)
 // Two slow nods before the eyes give in.
 p.nose+=.07*k+.1*hold(s,1,.7,1.9,.25)+.1*hold(s,2,.6,2.8,.25)
 p.squash+=.07*k-.04*deep*breath;p.shut=deep;p.ear+=.2*deep
 p.tailZ-=1.25*k;p.tailY-=1.4*k
 for(const [i,q] of p.paws.entries())q.z+=(i<2?-.17:.1)*k
 Object.assign(p.toy,{kind:'bubble',x:.05,y:.47,z:.84+.1*breath*deep,size:deep*(.35+.65*breath)*.11})
}}
// Over to the right: towards the middle of the pier, not the rail.
const flopping:Move={length:9,pose(p,s){
 const k=hold(s,0,.9,9),play=hold(s,1,.5,7.9)
 p.roll-=1.42*k+.14*play*sin(s*1.7);p.squash+=.04*hold(s,.7,.12,1.2,.3)
 p.tailX+=.35*play*sin(s*2.3);p.ear+=.2*play*max(0,sin(s*3))
 for(const [i,q] of p.paws.entries()){q.y+=play*(.03+.07*sin(s*3.4+i*1.9));q.z+=play*.08*cos(s*3.4+i*1.9);q.rx+=play*.3*cos(s*3.4+i*1.9)}
 p.shut=hold(s,4.4,.4,6.6)
}}
const chasing:Move={length:4.6,pose(p,s){
 const k=hold(s,0,.35,3.5,.4)
 p.spin+=6*PI*eased((s-.2)/3.2);p.trot+=k;p.look-=.3*k;p.tailY-=.5*k
 // Dizzy for a moment.
 p.lean+=.1*hold(s,3.3,.2,4.6,.7)*sin(s*9);p.shut=hold(s,3.5,.1,4)
}}
const pouncing:Move={length:4.4,pose(p,s){
 const low=hold(s,0,.4,1.9,.12),fly=hold(s,1.85,.1,2.4,.15)
 p.squash+=.13*low+.1*hold(s,2.37,.05,2.75,.25);p.nose+=.1*low-.2*fly*cos((s-1.85)*PI/.55)
 p.lean+=.1*hold(s,.7,.2,1.8)*sin(s*15);p.tailZ+=.35*low*sin(s*11);p.ear+=.25*low
 p.air+=leap(s,1.86,2.38,.42);p.ahead+=.42*eased((s-1.86)/.52)*(1-eased((s-3)/1.2))
 p.trot+=.8*hold(s,3,.2,4.25)
 for(const [i,q] of p.paws.entries())q.z+=(i<2?.12:-.12)*fly
}}
const kneading:Move={length:6.2,pose(p,s){
 const k=hold(s,0,.5,6.2),beat=sin(s*5)
 for(const i of [0,1] as const){const up=max(0,i?beat:-beat)*k;p.paws[i].y+=.13*up;p.paws[i].z+=.09*k;p.paws[i].rx-=.35*up}
 p.lean+=.05*k*beat;p.nose+=.05*k;p.tailY+=.35*k*sin(s*2.5);p.shut=hold(s,1,.4,5.4)
}}
const shaking:Move={length:2.4,pose(p,s){
 const k=hold(s,.3,.15,1.9,.9)
 p.lean+=.17*k*sin(s*30);p.ear+=.4*k*sin(s*30+1);p.tailZ+=.4*k*sin(s*30+2);p.shut=hold(s,.25,.1,1.7)
 p.squash+=.06*hold(s,0,.25,.6)
}}
/** What every harbour cat does. */
export const common={looking,washing,stretching,scratching,napping,flopping,chasing,pouncing,kneading,shaking} as const satisfies Record<string,Move>
export const at=(move:Move,s:number)=>{const p=still();move.pose(p,min(max(s,0),move.length));return p}
export type {Move}
