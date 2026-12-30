import {ballAt,courseAt,gymLap,sledAt,sledLap,snowRun,slideLap,type Pose} from './nursery-course.ts'

const {sin,cos,PI}=Math
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(v:number)=>clamp(v)**2*(3-2*clamp(v))
type Break='sniff'|'bounce'|'look'|'ramble'|'again'
type Plan={from:number,at:number,rate:number,rest:number,end:number,choice:Break}
const courses=[
 {lap:sledLap,stop:4.03},
 {lap:slideLap,stop:5.85},
 {lap:gymLap,stop:6.21}
] as const

// Plan the next decision only when a pup reaches the foot of its toy. The
// different clocks continue through dropped frames, without frame-based dice.
function randomStream(seed:number){
 let word=seed>>>0
 return ()=>{
  word=(Math.imul(1664525,word)+1013904223)>>>0
  return word/4294967296
 }
}
function plan(slot:number,at:number,from:number,rand:()=>number):Plan{
 const {lap,stop}=courses[slot]!
 const rate=.91+rand()*.20
 const rest=at+((stop-from+lap)%lap||lap)/rate
 const roll=rand()
 const choice=roll<.31?'again':slot===0&&roll<.56?'ramble':roll<.7?'sniff':roll<.86?'bounce':'look'
 const wait=choice==='again'?.05:choice==='ramble'?4.26+rand():1.26+rand()*2.1
 return {from,at,rate,rest,end:rest+wait,choice}
}
function phase(p:Plan,t:number){
 return p.from+Math.min(p.rest-p.at,t-p.at)*p.rate
}
function rest(p:Pose,choice:Break,u:number){
 const w=sin(PI*clamp(u))**2
 if(choice==='ramble'){
  // Wander from the snow bank around the pennants to the red hoops. Return
  // by the same path, so the sled stays parked until the tow line is picked up.
  const out=ease(u/.38)-ease((u-.62)/.38)
  p.z+=1.05*(ease(u/.23)-ease((u-.77)/.23))
  p.x+=2.13*(ease((u-.11)/.27)-ease((u-.62)/.27))
  p.y=.08*(1-out)+.154*(sin(PI*clamp((u-.105)/.155))**2+sin(PI*clamp((u-.74)/.155))**2)
  p.yaw=PI*(1-ease(u/.10)+.50*ease((u-.1)/.14)+.5*ease((u-.32)/.12)
   +.5*ease((u-.56)/.12)-.5*ease((u-.76)/.13))
  p.pitch=.33*sin(PI*clamp((u-.4)/.2))**2
 }else if(choice==='bounce'){
  p.y+=.29*sin(PI*u*2)**2
  p.yaw+=.44*sin(2*PI*u)*w
  p.pitch-=.14*w
 }else if(choice==='sniff'){
  p.pitch+=w*(.47+.096*cos(PI*6*u))
  p.yaw+=.5*sin(PI*u*2)*w
 }else if(choice==='look'){
  p.yaw+=1.23*sin(2*PI*u)*sin(PI*u)
  p.pitch-=.19*w
 }
 return p
}

function changeTurns(slot:number,u:number):Pose{
 // The climber takes the outside path while the slider takes the inside.
 const outer=slot===2,side=outer?-1:1
 const turn=ease(u/.25)-ease((u-.75)/.25)
 const along=ease((u-.13)/.74),x=5.14+2.08*(outer?1-along:along)
 const z=2.33+.25*(outer?1-along:along)+(outer?.86:-.08)*sin(PI*u)**2
 return {x,y:.04*(outer?1-along:along),z,yaw:side*turn*PI/2,pitch:0,gather:0}
}

export function freePlay(seed:number){
 const streams=[0,1,2,3,4].map(i=>randomStream(seed+Math.imul(0x85ebca6b,i)))
 let sled:Plan,left:Plan,right:Plan,swap=false,exchanged=false
 let start=0,last=-Infinity,turnAt=Infinity,turnEnd=Infinity
 const passSpeed=.93+streams[4]!()*.18
 function pair(){
  // Reserve both landings only when they arrive near one another; otherwise
  // either pup can repeat, wait or explore without holding up the other.
  swap=Math.abs(left.rest-right.rest)<3.6&&streams[3]!()<.64
  if(!swap){turnAt=turnEnd=Infinity;return}
  turnAt=Math.max(left.rest,right.rest)+.24
  turnEnd=turnAt+2.15
  for(const p of [left,right]){
   p.end=turnAt
   p.choice=turnAt-p.rest<.91?'again':streams[3]!()<.5?'look':'bounce'
  }
 }
 return (t:number,sinceCall:number)=>{
  if(t<last||last===-Infinity||t-last>90){
   start=t
   sled=plan(0,t,t%sledLap,streams[0]!)
   left=plan(1,t,t%slideLap,streams[1]!)
   right=plan(2,t,t%gymLap,streams[2]!)
   exchanged=false
   pair()
  }
  last=t
  while(t>=sled.end)sled=plan(0,sled.end,courses[0].stop,streams[0]!)
  while(t>=(swap?turnEnd:Math.min(left.end,right.end))){
   if(swap){
    exchanged=!exchanged
    left=plan(1,turnEnd,courses[1].stop,streams[1]!)
    right=plan(2,turnEnd,courses[2].stop,streams[2]!)
   }else if(left.end<right.end)left=plan(1,left.end,courses[1].stop,streams[1]!)
   else right=plan(2,right.end,courses[2].stop,streams[2]!)
   pair()
  }
  const snow=phase(sled,t),s=snow%sledLap
  const towing=s>=5.68&&s<9.66
  const actions=[towing?'tow':'sled','slide','gym']
  function play(slot:number,p:Plan){
   if(slot&&t>=turnAt){
    actions[slot]='change'
    return changeTurns(slot,(t-turnAt)/(turnEnd-turnAt))
   }
   const pose=slot?courseAt(slot,phase(p,t),sinceCall):snowRun(snow)
   if(t<p.rest)return pose
   actions[slot]=p.choice
   return rest(pose,p.choice,(t-p.rest)/(p.end-p.rest))
  }
  const clock=t+(t-start)*(passSpeed-1)+.18*sin((t-start)*.72)
  const pups=[play(0,sled),play(1,left),play(2,right),...[3,4,5].map(i=>courseAt(i,clock,sinceCall,seed))]
  if(exchanged){
   const tmp=pups[1]!
   pups[1]=pups[2]!;pups[2]=tmp
   const a=actions[1]!
   actions[1]=actions[2]!;actions[2]=a
  }
  return {pups,activities:actions,sled:sledAt(snow),towing,ball:ballAt(clock,sinceCall,seed)}
 }
}
