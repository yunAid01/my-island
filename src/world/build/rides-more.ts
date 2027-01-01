import type {RidePose} from './rides.ts'

// The third page of 꾸익 건설. Like the first rides, every place follows from the
// shared clock, and a friend is found by the spot alone.
export type MoreRide='balloon'|'train'|'viking'|'cups'|'slide'|'pool'
export type MorePart='basket'|'tether'|'boat'|'coach'|'saucer'|'cup'|'tube'|'duck'|'jet'|'starlet'|'flame'
export const balloonShape={pad:.34,floor:.12,half:.5,high:7.6} as const
export const trainShape={r:2.55,gap:.6,cars:4,seat:.6,rail:.2,pace:.42,out:3.25} as const
export const vikingShape={axle:4.75,arm:3.45,seat:.52,end:1.1,lanes:[-.74,.24,-.24,.74],pace:1.45} as const
export const cupShape={deck:.3,floor:2.8,r:1.6,cups:4,seat:.44,pace:.42,spin:1.35} as const
export const slideShape={top:3.3,r:1.72,from:.35,turns:1.2,low:.42,loop:12,riders:3} as const
export const poolShape={r:2.65,rim:.62,water:.46,ring:1.42,tubes:4} as const
export const fountainShape={r:2.15,rim:.52,water:.36,bowl:1.5,star:2.75} as const
const tau=Math.PI*2,sits=.4,{sin,cos}=Math,level={rx:0,rz:0},soft=(p:number)=>{const q=Math.min(1,Math.max(0,p));return q*q*(3-2*q)}
const turnOf=(a:number)=>a*180/Math.PI
export const balloonLift=(t:number,ridden:number)=>balloonShape.high*soft(ridden)+.3*ridden*sin(t*.55)
export const shipTilt=(t:number,ridden:number)=>(.05+.66*ridden)*sin(t*vikingShape.pace)
export const coachAngle=(i:number,t:number)=>t*trainShape.pace%tau-i*trainShape.gap
const cupAngle=(i:number,t:number)=>t*cupShape.pace%tau+i*tau/cupShape.cups
const cupTurn=(i:number,t:number)=>(i%2?-1:1)*(t*cupShape.spin%tau)+i*1.3
const tubeAt=(i:number,t:number)=>{const a=t*.13%tau+i*tau/poolShape.tubes+.16*sin(t*.5+i*2);return {u:poolShape.ring*sin(a),v:poolShape.ring*cos(a),y:poolShape.water+.05*sin(t*1.7+i*1.9),turn:turnOf(t*.21%tau+i*1.7)}}
// The chute winds down and out of the same side of the tower it is entered by.
export function chute(p:number){
 const {top,low,r,from,turns}=slideShape,a=from+p*turns*tau
 return {a,u:r*sin(a),v:r*cos(a),y:top-.12-(top-.12-low)*p}
}
type Stage='climb'|'step'|'down'|'back'
export function slideStage(i:number,t:number):{stage:Stage,p:number}{
 const {loop,riders}=slideShape,w=(t/loop+i/riders)%1,cuts=[['climb',.3],['step',.38],['down',.9],['back',1]] as const
 let from=0
 for(const [stage,to] of cuts){if(w<to)return {stage,p:(w-from)/(to-from)};from=to}
 return {stage:'back',p:1}
}
function sliding(i:number,t:number):RidePose{
 const {stage,p}=slideStage(i,t),{top,from}=slideShape,first=chute(0),last=chute(1)
 if(stage==='climb')return {u:0,v:0,y:.12+(top-.12)*p,turn:turnOf(from)+180,...level}
 if(stage==='step'){const q=soft(p);return {u:first.u*q,v:first.v*q,y:top-.12*q-.1*q,turn:turnOf(from)+90*q,...level}}
 if(stage==='down'){const q=p**1.15,c=chute(q);return {u:c.u,v:c.v,y:c.y+.06-sits+.24*(1-soft(p*9)),turn:turnOf(c.a)+90,rx:.1,rz:0}}
 const q=soft(p);return {u:last.u*(1-q),v:last.v*(1-q),y:(last.y+.06-sits)*(1-q)+.12*q+.5*sin(Math.PI*p),turn:turnOf(last.a)+90+90*q,...level}
}
type Local={u:number,v:number,y:number}
// What it covers on the lawn: a radius, or half its width and depth.
export type Foot=readonly [number,number?]
type More={foot:Foot,places:number,pose:(i:number,t:number,ridden:number)=>RidePose,
 // How they sit: on a bench, on the floor, or on their feet.
 feel:(i:number,t:number)=>'lap'|'floor'|'stand',
 // How far a friend's last known spot is from a place, where plain distance would mislead.
 apart?:(p:Local,q:Local)=>number}
export const moreRides:Record<MoreRide,More>={
 balloon:{foot:[1.75],places:2,feel:()=>'stand',pose:(i,t,ridden)=>({u:(i?1:-1)*balloonShape.half,v:.08,y:balloonShape.pad+balloonShape.floor+balloonLift(t,ridden),turn:0,...level}),
  // It only goes up and down, and says nothing of how far.
  apart:(p,q)=>{const d=Math.hypot(p.u-q.u,p.v-q.v);return d<.4&&p.y>.1?d:9}},
 train:{foot:[trainShape.out],places:trainShape.cars,feel:()=>'lap',pose:(i,t)=>{const a=coachAngle(i,t),{r,seat,rail}=trainShape;return {u:r*sin(a),v:r*cos(a),y:rail+seat-sits,turn:turnOf(a)+90,...level}}},
 viking:{foot:[3.5,1.65],places:4,feel:()=>'lap',pose(i,t,ridden){
  const {axle,arm,seat,end,lanes}=vikingShape,side=i<2?-1:1,a=shipTilt(t,ridden),x=side*end,y=seat-arm-sits
  return {u:x*cos(a)-y*sin(a),v:lanes[i]!,y:axle+x*sin(a)+y*cos(a),turn:-side*90,rx:side*a,rz:0}
 // Four lanes across the ship: the swing itself never changes them.
 },apart:(p,q)=>Math.abs(p.v-q.v)<.24&&Math.hypot(p.u-q.u,p.y-q.y)<2.4&&p.y>.1?Math.abs(p.v-q.v):9},
 cups:{foot:[cupShape.floor],places:cupShape.cups,feel:()=>'lap',pose(i,t){const a=cupAngle(i,t),b=cupTurn(i,t),{r,deck,seat}=cupShape;return {u:r*sin(a)-.2*sin(b),v:r*cos(a)-.2*cos(b),y:deck+seat-sits,turn:turnOf(b),...level}}},
 slide:{foot:[2.35],places:slideShape.riders,feel:(i,t)=>slideStage(i,t).stage==='down'?'floor':'stand',pose:sliding},
 pool:{foot:[poolShape.r+.12],places:poolShape.tubes,feel:()=>'floor',pose(i,t){const q=tubeAt(i,t);return {...q,y:q.y+.13-sits,...level}}}
}
export const isMore=(id:string):id is MoreRide=>Object.hasOwn(moreRides,id)
type PartPose=Partial<RidePose>&{size?:number,tall?:number}
export const moreParts:Record<MorePart,(i:number,t:number,ridden:number)=>PartPose>={
 basket:(_,t,ridden)=>({y:balloonShape.pad+balloonLift(t,ridden)}),
 tether:(_,t,ridden)=>({y:balloonShape.pad,tall:Math.max(.01,balloonLift(t,ridden))}),
 boat:(_,t,ridden)=>({y:vikingShape.axle,rz:shipTilt(t,ridden)}),
 coach(i,t){const a=coachAngle(i,t),{r,rail}=trainShape;return {u:r*sin(a),v:r*cos(a),y:rail,turn:turnOf(a)+90}},
 saucer:(_,t)=>({turn:turnOf(t*cupShape.pace%tau)}),
 cup(i,t){const a=cupAngle(i,t),{r,deck}=cupShape;return {u:r*sin(a),v:r*cos(a),y:deck,turn:turnOf(cupTurn(i,t))}},
 tube:(i,t)=>tubeAt(i,t),
 duck:(_,t)=>({u:.16*sin(t*.4),v:.16*cos(t*.33),y:poolShape.water+.03*sin(t*2.1),turn:turnOf(t*.3%tau)}),
 jet:(i,t)=>({y:i?fountainShape.bowl:fountainShape.water,tall:1+.07*sin(t*5.3+i*2)+.04*sin(t*8.9)}),
 starlet:(_,t)=>({y:fountainShape.star+.05*sin(t*1.4),turn:turnOf(t*.6%tau)}),
 flame:(i,t)=>({y:.16,turn:i*70+12*sin(t*1.9+i),size:1+.06*sin(t*7.3+i*2),tall:1+.16*sin(t*9.1+i*2.4)+.09*sin(t*14.7+i)})
}
