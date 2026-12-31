import {rise} from '../harbor/harbor.ts'
import {tideLine} from '../harbor/marina.ts'
import {spanFor} from '../land/scale.ts'
import {eased} from '../smooth.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'

// Two log rafts on the great river of 아마존섬. They go up and down between a
// landing on the village side and one in the woods, passing one another halfway,
// by the clock everybody shares: nobody has to send where a raft is. A raft is
// a piece of floor that moves, so whoever stands on it is simply carried along.
type Point={x:number,z:number}
export type RaftPlace=Point&{y:number,yaw:number,speed:number}
export type Landing={x:number,z:number,side:-1|1,foot:number,tip:number,y:number,berth:Point,goal:Point}
const unit=spanFor('amazon')
/** Half the width and length of a raft, and of a landing stage. */
export const raftHalf={x:1.9,z:2.7},stageHalf=1.25
export const deckLevel=tideLine+.62
const wade=-.39*rise,end=Math.PI*1.5/.58*unit,pass=2.75
// The middle of the river as the ground, the current and the foam all know it.
const middle=(z:number)=>2.75*Math.sin(z/unit*.58)*unit
const bed=(seed:number,x:number,z:number)=>expeditionHeight('amazon',x/unit,z/unit,seed)*rise
/** One landing at each end, where the river runs straight along the banks. */
const stages=new Map<number,readonly [Landing,Landing]>()
export function raftLandings(seed:number){
 const known=stages.get(seed);if(known)return known
 const make=(z:number,side:-1|1):Landing=>{
  // From the middle of the water to the first ground that is dry over the whole width.
  let foot=middle(z)
  while([-1.2,-.6,0,.6,1.2].some(d=>bed(seed,foot,z+d)<wade+.05)&&Math.abs(foot-middle(z))<30)foot+=side*.25
  const tip=foot-side*4.6,berth={x:tip-side*(raftHalf.x+.08),z}
  return {x:(foot+tip)/2,z,side,foot,tip,y:deckLevel+.06,berth,goal:{x:foot+side*2.4,z}}
 }
 const pair=[make(end,1),make(-end,-1)] as const
 if(stages.size>7)stages.delete(stages.keys().next().value!)
 stages.set(seed,pair);return pair
}
type Course={points:Point[],length:number}
const courses=new Map<number,Course>()
const half=(z:number)=>eased(Math.min(1,(end-Math.abs(z))/20))
function course(seed:number){
 const known=courses.get(seed);if(known)return known
 const [south,north]=raftLandings(seed),points:Point[]=[],rows=900
 for(let i=0;i<=rows;i++){
  const z=end-2*end*i/rows,shore=z>0?south.berth.x-middle(end):north.berth.x-middle(-end)
  points.push({x:middle(z)+shore*(1-half(z)),z})
 }
 // Even steps along the water, so the pace is the same in the bends.
 const runs=[0];for(let i=1;i<=rows;i++)runs.push(runs[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z))
 const length=runs[rows]!,even:Point[]=[],count=Math.ceil(length)
 for(let i=0,k=1;i<=count;i++){
  const d=length*i/count;while(k<rows&&runs[k]!<d)k++
  const a=points[k-1]!,b=points[k]!,u=(d-runs[k-1]!)/(runs[k]!-runs[k-1]!||1)
  even.push({x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u})
 }
 const made={points:even,length};if(courses.size>7)courses.delete(courses.keys().next().value!)
 courses.set(seed,made);return made
}
function along({points,length}:Course,d:number):Point{
 const s=Math.max(0,Math.min(1,d/length))*(points.length-1),i=Math.min(points.length-2,Math.floor(s)),a=points[i]!,b=points[i+1]!
 return {x:a.x+(b.x-a.x)*(s-i),z:a.z+(b.z-a.z)*(s-i)}
}
export const dwell=22,cruise=3.1,pull=7
const sail=(seed:number)=>course(seed).length/cruise+pull
/** Metres made after so many seconds under way: a soft start and a soft stop. */
function made(seed:number,t:number){
 const total=course(seed).length,time=sail(seed)
 const part=(s:number)=>cruise*s*s/(2*pull)
 if(t<=0)return 0
 if(t>=time)return total
 return t<pull?part(t):t>time-pull?total-part(time-t):cruise*(t-pull/2)
}
/** Where a raft is in its round: which landing it leaves, and how long it still waits there. */
export function raftRound(seed:number,index:number,seconds:number){
 const leg=dwell+sail(seed),turn=2*leg,t=((seconds+index*leg)%turn+turn)%turn,back=t>=leg,u=back?t-leg:t
 return {from:(back?1:0) as 0|1,wait:Math.max(0,dwell-u),under:Math.max(0,u-dwell),left:Math.max(0,leg-u)}
}
export function raftAt(seed:number,index:number,seconds:number):RaftPlace{
 const {from,under}=raftRound(seed,index,seconds),line=course(seed),done=made(seed,under),d=from?line.length-done:done
 const p=along(line,d),a=along(line,d-1.2),b=along(line,d+1.2),dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
 // Each keeps to its own right hand, so the two never touch.
 const lane=pass*eased(Math.min(1,done/26))*eased(Math.min(1,(line.length-done)/26))*(from?-1:1)
 const speed=under<=0?0:made(seed,under+.5)-made(seed,under-.5)
 return {x:p.x-dz/l*lane,z:p.z+dx/l*lane,y:deckLevel+.05*Math.sin(seconds*1.3+index*2)+.025*Math.sin(seconds*2.1),yaw:Math.atan2(-dx,-dz),speed}
}
/** Places on deck, in the raft's own metres: x to the right, z to the stern. */
export function onDeck(raft:RaftPlace,p:Point){
 const s=Math.sin(raft.yaw),c=Math.cos(raft.yaw),dx=p.x-raft.x,dz=p.z-raft.z
 return {x:dx*c-dz*s,z:dx*s+dz*c}
}
export function fromDeck(raft:RaftPlace,q:Point){
 const s=Math.sin(raft.yaw),c=Math.cos(raft.yaw)
 return {x:raft.x+q.x*c+q.z*s,z:raft.z-q.x*s+q.z*c}
}
/** Where the ferryman stands with the long oar; nobody walks through him. */
export const ferryman={x:0,z:2.05}
let clock:number|undefined
const current=new Map<number,readonly RaftPlace[]>()
export const setRaftClock=(seconds:number|undefined)=>{if(seconds!==clock){clock=seconds;current.clear()}}
/** Both rafts now, worked out once a frame. */
export function rafts(seed:number){
 let here=current.get(seed)
 if(!here){here=clock===undefined?[]:[raftAt(seed,0,clock),raftAt(seed,1,clock)];current.set(seed,here)}
 return here
}
export const raftClock=()=>clock
export function raftUnder(seed:number,x:number,z:number,margin=0,seconds=clock){
 if(seconds===undefined||Math.abs(z)>end+4)return undefined
 for(const index of [0,1]){
  const raft=seconds===clock?rafts(seed)[index]!:raftAt(seed,index,seconds)
  if(Math.abs(raft.x-x)+Math.abs(raft.z-z)>7)continue
  const q=onDeck(raft,{x,z})
  if(Math.abs(q.x)<raftHalf.x+margin&&Math.abs(q.z)<raftHalf.z+margin)return {index,raft,at:q}
 }
 return undefined
}
/** The planks of a landing stage, undefined elsewhere. */
export function stageFloor(seed:number,x:number,z:number):number|undefined{
 if(Math.abs(Math.abs(z)-end)>stageHalf-.15)return undefined
 for(const l of raftLandings(seed)){
  const out=(x-l.tip)*l.side
  if(l.z*z<0||out<-.13||out>6.4)continue
  const y=stageTop(l,out),land=bed(seed,x,z)
  // Mud too low to walk on still lies above the planks at the waterline.
  return land<=y?y:land<wade+.05?land+.03:undefined
 }
 return undefined
}
/** The deck of a raft; null where the ferryman stands, undefined elsewhere. */
export function raftFloor(seed:number,x:number,z:number):number|null|undefined{
 const on=raftUnder(seed,x,z,-.04)
 if(!on)return undefined
 return Math.hypot(on.at.x-ferryman.x,on.at.z-ferryman.z)<.62?null:on.raft.y+.02
}
/** The stage is level over the water and runs up to the bank as a short ramp. */
export function stageTop(l:Landing,out:number){return l.y+Math.max(0,out-3.4)*.42}
/** Whoever stood on a raft a moment ago is still on the same plank now. */
export function carried(seed:number,p:Point&{yaw?:number},before:number,now:number){
 const on=raftUnder(seed,p.x,p.z,0,before)
 if(!on||Math.abs(now-before)>1)return undefined
 const raft=raftAt(seed,on.index,now)
 return {...fromDeck(raft,on.at),y:raft.y+.02,turn:Math.atan2(Math.sin(raft.yaw-on.raft.yaw),Math.cos(raft.yaw-on.raft.yaw))}
}
