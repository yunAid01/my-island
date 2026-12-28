import type {Act} from '../../world/zoo/habits.ts'
import type {Plan} from './plan.ts'
import type {Pose} from './pose.ts'

const {sin,cos,max,min,PI}=Math
/** `s`: seconds into the act, `t`: the clock, `i`: which animal, so no two move together. */
export type Beat={s:number,t:number,i:number,graze:number}
type Play=(p:Pose,plan:Plan,b:Beat)=>void
/** How much of the neck's bend the head takes back so the mouth meets the grass, and how far the shoulders dip. */
export const NOD:Partial<Record<Plan['kind'],number>>={zebra:-.5,deer:-.5,giraffe:-.42,flamingo:.05},STOOP=.15,BOW:Partial<Record<Plan['kind'],number>>={giraffe:.2,deer:.2,zebra:.05,flamingo:.4}
const pulse=(t:number,every:number,long:number,i=0)=>{const k=((t+i*1.37)%every)/long;return k<1?sin(k*PI):0}
const front=(plan:Plan)=>plan.legs.filter(l=>l.bend===1).length
const body=(plan:Plan)=>plan.bones[0]!
function hold(p:Pose,i:number,x:number,y:number,z:number){Object.assign(p.feet[i]!,{x,y,z,w:1})}
// Down on the belly: forelegs folded under or laid out in front, hind legs tucked at the side.
function settle(p:Pose,plan:Plan,out:boolean){
 const hips=body(plan),low=hips.r*(out?.9:.98);p.drop=hips.at[1]-low
 plan.legs.forEach((l,i)=>{const s=Math.sign(l.hip[0]),[x,y,z]=l.foot,long=l.hip[1]-y
  if(l.bend===1)hold(p,i,x*(out?.95:.75),y*.85,l.hip[2]+(out?long*.78:long*.1));else hold(p,i,x+s*long*.2,y*.9,l.hip[2]+long*.04)})
}
// Back on the haunches, forepaws free. `tall` 1 is upright like a bear, .45 like a cat.
function haunch(p:Pose,plan:Plan,tall:number){
 const hips=body(plan);p.pitch=-1.25*tall-.1;p.drop=hips.at[1]-hips.r*(tall>.7?1.02:1.0);p.neck=1.0*tall+.05;p.head=.12*tall
 plan.legs.forEach((l,i)=>{if(l.bend===-1)hold(p,i,l.foot[0]*(tall>.7?1.35:1.1),l.foot[1]*(tall>.7?1.15:.9),l.hip[2]+(tall>.7?.62:.1))})
}
const acts:Partial<Record<Act,Play>>={
 stand(p,_plan,{t,i}){p.neckYaw=.35*sin(t*.31+i*2)+.15*sin(t*.83+i);p.neck=.06*sin(t*.7+i)},
 graze(p,plan,{s,t,i,graze}){
  const lift=pulse(s,9,2.2,i);p.neck=graze*(1-.55*lift);p.arch+=STOOP*(1-lift);p.pitch=(BOW[plan.kind]??0)*(1-lift);p.head=p.neck*(NOD[plan.kind]??-.3)+.05*sin(t*5.2+i)*(1-lift);p.neckYaw=.28*sin(t*.42+i*2);p.headYaw=.08*sin(t*1.9+i)
 },
 lie(p,plan,{t,i}){const paws=plan.gait.duty<.66&&['lion','tiger'].includes(plan.kind);settle(p,plan,paws);p.neckYaw=.4*sin(t*.27+i*2);p.neck=-.05+.05*sin(t*.6);p.tail=.5*sin(t*1.1+i)},
 sleep(p,plan,{t}){settle(p,plan,plan.kind!=='panda');p.lids=1;p.neck=plan.kind==='lion'?.62:.7;p.head=-.3+.03*sin(t*1.3);p.arch=.02*sin(t*1.3)},
 sit(p,plan,{t,i}){
  const tall=front(plan)&&['bear','panda'].includes(plan.kind);haunch(p,plan,tall?1:.4);p.neckYaw=.35*sin(t*.4+i)
  if(tall)plan.legs.forEach((l,k)=>{if(l.bend===1)hold(p,k,l.foot[0]*1.0,.62+.02*sin(t*1.5+k),.12)})
 },
 // Upright on the haunches with one paw in the air: 에버랜드의 불곰은 손님에게 이렇게 인사한다.
 wave(p,plan,{s,t}){haunch(p,plan,1);p.headRoll=.16*sin(s*1.8);p.ear=.2*sin(t*9)*pulse(s,3,.6)
  plan.legs.forEach((l,k)=>{if(l.bend!==1)return;if(l.name==='FL')hold(p,k,.52+.13*sin(s*7),1.58,.14);else hold(p,k,l.foot[0]*.9,.66,.14)})},
 // A stem of bamboo held in both paws, bitten from the side.
 eat(p,plan,{s,t,i}){haunch(p,plan,1);const bite=max(0,sin(s*.9+i));p.head+=.1*bite+.045*sin(t*9)*(bite>.2?1:0);p.headRoll=.1*sin(s*.45+i);p.neckYaw=.1*sin(s*.3)
  plan.legs.forEach((l,k)=>{if(l.bend===1)hold(p,k,Math.sign(l.foot[0])*(l.name==='FL'?.1:.13),(l.name==='FL'?.92:.72)+.12*bite,.36-.05*bite)})},
 // Over on the back, feet in the air, rocking from side to side.
 roll(p,plan,{s,t}){const r=body(plan).r;p.roll=min(1,s*.9)*PI+.42*sin(s*2.1);p.drop=body(plan).at[1]-r*.98;p.neck=.35;p.headRoll=.2*sin(s*2.1)
  plan.legs.forEach((l,k)=>hold(p,k,-l.foot[0]*.9,r*2.35+.09*sin(t*4+k*1.7),l.hip[2]+(l.bend===1?.14:-.02)+.1*cos(t*3.3+k)))},
 stretch(p,plan){p.pitch=.36;p.neck=-.75;p.tailUp=.9;p.ear=.3;p.lids=.8;plan.legs.forEach((l,k)=>{if(l.bend===1)hold(p,k,l.foot[0]*1.1,l.foot[1],l.foot[2]+.42)})},
 // Sweep the grass, curl it up, put it in the mouth.
 feed(p,_plan,{s,t,i}){const k=(s*.24+i*.13)%1,up=max(0,sin((k-.38)*PI/.5))*(k>.38&&k<.88?1:0);const tip=Math.sqrt(up);p.trunk=[.1+.05*up,.08+.6*up,.12+1.1*tip,-.35+1.9*tip];p.trunk[0]!+=.07*sin(t*1.7+i)*(1-up);p.neck=.12-.1*up;p.neckYaw=.12*sin(t*.35+i)},
 spray(p,_plan,{s,t}){const up=min(1,s*.7);p.trunk=[-1.15*up,-.75*up,-.5*up+.06*sin(t*7),-.35*up];p.neck=-.2*up;p.ear=.35*up*sin(t*4.4)},
 browse(p,_plan,{s,t,i}){p.neck=-.28+.08*sin(s*.6+i);p.neckYaw=.5*sin(s*.23+i*2);p.head=-.28+.07*sin(t*3.6);p.headYaw=.14*sin(t*1.1+i)},
 // Too tall to drink standing: the forelegs go wide first.
 drink(p,plan,{s,graze}){const k=min(1,s*.45);p.pitch=BOW.giraffe!*k;p.drop=.16*k;p.neck=graze*min(1,max(0,s-1)*.4);p.arch+=STOOP*k;p.head=p.neck*NOD.giraffe!;plan.legs.forEach((l,i)=>{if(l.bend===1)hold(p,i,l.foot[0]*(1+3.3*k),l.foot[1],l.foot[2]+.25*k)})},
 oneleg(p,plan,{t,i}){const k=i%2,l=plan.legs[k]!;hold(p,k,l.foot[0]*.4,.62,.02);p.roll=(k?-1:1)*.05;p.neckYaw=.25*sin(t*.3+i)},
 filter(p,_plan,{s,t,i,graze}){const lift=pulse(s,8,2,i);p.neck=graze*(1-.8*lift);p.arch+=STOOP*(1-lift);p.pitch=BOW.flamingo!*(1-lift);p.head=p.neck*NOD.flamingo!;p.neckYaw=.35*sin(t*1.3+i)*(1-lift)},
 preen(p,_plan,{t,i}){const side=i%2?1:-1;p.neck=1.1;p.neckYaw=side*1.9+.08*sin(t*5);p.head=.35+.1*sin(t*6.5);p.wing=.16},
 flap(p,_plan,{t}){p.wing=.95+.6*sin(t*13);p.neck=-.25;p.drop=-.015*sin(t*13)}
}
export function play(act:Act,p:Pose,plan:Plan,b:Beat){
 const {t,i}=b
 // Every animal breathes, blinks, flicks an ear and swings its tail, each to its own time.
 p.arch=.012*sin(t*1.5+i);p.lids=pulse(t,3.7+i%3*.8,.16,i);p.ear=.3*pulse(t,5.3+i%4,.35,i)+(plan.kind==='elephant'?.22*sin(t*1.6+i):0)
 p.tail=.32*sin(t*(1.7+i%3*.3)+i);acts[act]?.(p,plan,b)
}
