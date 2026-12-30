import {still,type Act} from '../pet-commands/acts.ts'
import {nurseryLayout,yardCenter} from '../homes/boksul-yard.ts'

// What visiting pets do at the kindergarten: a train round the ball players,
// then a row along the front that watches the ball and puts up its paws.
// The classmates keep the middle and both sides, so neither game crosses theirs.
const {sin,cos,PI}=Math,middle={x:yardCenter.x+nurseryLayout.court.x,z:yardCenter.z+.4},wide=3.12,deep=2.35,gap=.92,pace=2.5
const around=(a:number)=>({x:middle.x+wide*sin(a),z:middle.z+deep*cos(a)})
// Laid out by length, so the train keeps its spacing in the bends.
const steps=360,lengths=(()=>{
 const out=[0];let last=around(0)
 for(let i=1;i<=steps;i++){const p=around(2*PI*i/steps);out.push(out[i-1]!+Math.hypot(p.x-last.x,p.z-last.z));last=p}
 return out
})()
const round=lengths[steps]!
function onTrack(s:number){
 const at=((s%round)+round)%round,i=lengths.findIndex((l,k)=>k>0&&l>=at),a=lengths[i-1]!,f=(at-a)/(lengths[i]!-a)
 return around(2*PI*(i-1+f)/steps)
}
export const rowPlace=(index:number,count:number)=>({x:middle.x+(index-(count-1)/2)*Math.min(1.05,4/Math.max(1,count-1)),z:yardCenter.z+2.98})
/** Seconds of the train for a class that lasts `long` seconds; whole laps, one at least. */
export const trainTime=(long:number)=>Math.max(1,Math.round(long*.55*pace/round))*round/pace
/** `u` is the time since class began, `count` how many came. The first pet leads. */
export function lesson(u:number,long:number,index:number,count:number,settled:number):Act{
 const act:Act={...middle,yaw:0,run:false,roll:0,hop:0,speed:3.4},train=trainTime(long)
 if(u<train){
  const s=Math.max(0,u)*pace-index*gap,p=onTrack(s),q=onTrack(s+.15)
  return {...act,...p,yaw:Math.atan2(q.x-p.x,q.z-p.z),run:true,lead:true,speed:8,hop:.1*Math.max(0,sin(u*8+index*.9))}
 }
 // Paws up by turns, "me, me!", and everybody claps along in between.
 const v=u-train,turn=Math.floor(v/1.3)%(count+1),mine=turn===index||turn===count,up=mine&&settled>.4?sin(PI*(v/1.3%1)):0
 const pose=still(.25+.2*Math.abs(sin(v*5+index)),.35,{hop:.16*up,nod:-.12*up+.05*sin(v*2.4+index),bob:-.04})
 pose.limbs[index%2]!.open+=2.1*up
 return {...act,...rowPlace(index,count),yaw:PI,pose}
}
