import type * as T from 'three'
import type {BottaAct} from '../../../world/residents/botta/botta-day.ts'
// Gestures for the four of 보따, laid over their usual stance. Only the
// forearms bend at the elbow, so each act leads with the whole round body.
type Body={actor:T.Object3D,bones:readonly T.Object3D[]}
export type Played=Exclude<BottaAct,'stall'|'walk'|'chase'|'bonk'>
export function bottaAct(who:number){
 let shown:Played|undefined,gain=0,last=-1
 // The hand that holds the drumstick, toast, spoon or vial, and the free one.
 const treat=who===0||who===3?4:3,free=treat===4?3:4
 return {
  gain:(act:Played)=>shown===act?gain:0,
  play(act:Played|undefined,t:number,{actor,bones}:Body){
   const dt=last<0?1:Math.max(0,t-last);last=t
   // One gesture settles before the next begins, so no arm ever snaps.
   const same=act===shown
   gain+=((same&&act?1:0)-gain)*(1-Math.exp(-dt*7))
   if(!same&&gain<.06)shown=act
   actor.scale.set(1,1,1)
   if(!shown||gain<.001)return
   const g=gain,k=t+who*1.7,s=Math.sin
   const arm=(i:number,x:number,z=0)=>{const r=bones[i]!.rotation;r.x+=(x-r.x)*g;r.y*=1-g;r.z+=(z-r.z)*g}
   const squash=(n:number)=>{actor.scale.y=1-n*g;actor.scale.x=actor.scale.z=1+n*.42*g}
   switch(shown){
    case 'chat':arm(3,-.45-.35*s(k*4.1));arm(4,-.45+.35*s(k*4.1+.8));actor.rotation.z+=g*.04*s(k*3.2);break
    case 'listen':actor.rotation.x+=g*.07*Math.max(0,s(k*2.6));actor.rotation.z+=g*.05*s(k*.9);break
    case 'laugh':squash(.05*Math.abs(s(k*8)));actor.rotation.x-=g*.1;arm(free,-.25+.12*s(k*8));break
    case 'surprised':actor.position.y+=g*.2*Math.abs(s(t*7));actor.rotation.x-=g*.21;arm(3,-.9);arm(4,-.9);break
    // Steady hands on the stick, stepping in and out to find the angle.
    case 'film':arm(free,-.12+.05*s(k*.9));actor.rotation.x+=g*(.06+.05*s(k*1.3));actor.rotation.z+=g*.07*s(k*.8);break
    case 'pose':{
     const n=Math.floor(k/2.2)%3,pop=Math.exp(-((k/2.2)%1)*7)
     squash(.07*pop);actor.rotation.z+=g*[.13,-.13,0][n]!
     arm(3,n===1?-1.5:-.5,n===2?.5:0);arm(4,n===0?-1.5:-.5,n===2?-.5:0);break
    }
    case 'selfie':arm(free,-.4);arm(treat,-.9-.15*s(k*5));actor.rotation.z+=g*(free===3?-.1:.1);actor.rotation.x-=g*.05;break
    // Reach, clink, and a happy sip or bite.
    case 'cheers':{
     const u=(t*.3)%1,clink=Math.exp(-(((u-.3)/.09)**2)),bite=Math.exp(-(((u-.72)/.13)**2))
     arm(treat,-.35-.5*clink-1.15*bite);actor.rotation.x+=g*(.2*clink-.12*bite);actor.rotation.z+=g*(who%2?.16:-.16)*clink;actor.position.y+=g*.07*clink;break
    }
    case 'squat':{const dip=.5-.5*Math.cos(k*2.6);squash(.23*dip);arm(3,-.75*dip);arm(4,-.75*dip);break}
    case 'dance':
     actor.position.y+=g*.1*Math.abs(s(t*5+who*.3));actor.rotation.y+=g*.42*s(t*2.5);actor.rotation.z+=g*.1*s(t*5)
     arm(3,-.8-.6*s(t*5),.3);arm(4,-.8+.6*s(t*5),-.3);bones[1]!.rotation.x+=g*.25*s(t*5);bones[2]!.rotation.x-=g*.25*s(t*5);break
    case 'taste':{const bite=Math.max(0,s(k*1.6))**2;arm(treat,-.2-1.35*bite);actor.rotation.x+=g*(.08*bite-.03);squash(.03*Math.abs(s(k*9))*(1-bite));break}
    // Asleep on both feet: sinking slowly, then a small start upright.
    case 'nap':{const u=(k*.14)%1,sink=u<.9?u/.9:1-(u-.9)/.1;actor.rotation.x+=g*.27*sink;actor.rotation.z+=g*.09*s(k*.7);squash(.025+.02*s(k*1.7));arm(3,.12);arm(4,.12);break}
    case 'game':arm(4,-.22+.05*s(k*17));arm(3,-.3+.07*s(k*13));actor.rotation.x+=g*(.12+.02*s(k*2));actor.rotation.z+=g*.11*s(k*1.1);break
    // Two hands to the mouth, then one big hop: who is coming along?
    case 'call':{const hop=Math.max(0,s(k*2.4));arm(free,-1.55-.25*s(k*9),free===3?.25:-.25);arm(treat,-.7);actor.position.y+=g*.13*hop*hop;actor.rotation.x-=g*.09;break}
    case 'stretch':arm(3,-1.6,.35);arm(4,-1.6,-.35);actor.rotation.z+=g*.15*s(k*1.8);actor.scale.y=1+g*.035;break
    case 'lab':arm(4,-.45+.35*s(k*10));arm(3,-.3);actor.rotation.x+=g*.05;actor.rotation.z+=g*.04*s(k*10);break
   }
  }
 }
}
// The usual stance of each host, walking or talking, under any gesture.
export function perform(bones:readonly T.Object3D[],id:string,time:number,walking:boolean,accent:number){
 const step=walking?.46*Math.sin(time*8.6):0
 bones[1]!.rotation.x=step;bones[2]!.rotation.x=-step
 const left=bones[3]!.rotation,right=bones[4]!.rotation
 const sway=.5+.5*Math.sin(time*3.3)
 left.set(.14*step,0,0);right.set(-.14*step,0,0)
 if(id==='chicken'){
  // Lift the drumstick like a dumbbell, then switch to the empty hand.
  right.x=-.52*(.25+accent*.75)*sway
  left.x=-.64*accent*(1-sway)
 }else if(id==='toast'){
  left.x=.48*accent
  right.z=-.42*accent
  right.x=-.26*sway
 }else if(id==='spoon'){
  left.y=(.41+.084*sway)*accent
  right.z=(.057+.16*accent)*Math.sin(time*14)
 }else{
  right.z=-(.09+.31*accent)*Math.sin(time*8)
  left.z=.18+.37*accent
 }
}
