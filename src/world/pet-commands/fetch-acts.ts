import type {Floor} from '../park/parade.ts'
import {still,type Act,type Owner} from './acts.ts'
import {flight,leap,ramp,release,toyAt,type Chase,type Point,type Throw} from './fetch.ts'

const {sin,cos,PI}=Math
const away=(from:Point,to:Point,gap:number):Point=>{
 const d=Math.hypot(from.x-to.x,from.z-to.z)||1
 return {x:to.x+(from.x-to.x)/d*gap,z:to.z+(from.z-to.z)/d*gap}
}
/** Hurries when the owner has walked on in the meantime. */
const home=(pos:Point,owner:Point,speed:number)=>Math.min(7.2,speed+1.6*Math.max(0,Math.hypot(pos.x-owner.x,pos.z-owner.z)-1))
const face=(a:Point,b:Point)=>Math.atan2(b.x-a.x,b.z-a.z)
/** `order` is the place among those that run along, so a gap in the numbers leaves no gap in the line. */
type Runner={place:number,pos:Point,spot:Point,order?:number}

/** The pet that gets the toy: chase, pick up, carry it home, hand it over. */
function winner(t:Throw,c:Chase,{pos,spot}:Runner,owner:Owner,now:number):Act{
 const age=now-t.start,since=now-c.since,toy=toyAt(t,now),yaw=face(pos,toy)
 const act:Act={...pos,yaw,run:false,roll:0,hop:0}
 if(c.phase==='chase'){
  // Wiggle at the wind-up, then go the moment it leaves the hand.
  if(age<release)return {...act,...spot,yaw:face(spot,t.to),pose:still(.3,.35,{bob:-.16,shift:.09*sin(age*26),nod:-.1})}
  if(t.toy==='ball'){
   const goal=toy.landed?toy:t.to
   return {...act,...away(pos,goal,.5),run:Math.hypot(pos.x-goal.x,pos.z-goal.z)>.62,lead:true,speed:5.6}
  }
  // Pace the run to be under the disc exactly when it comes down.
  const left=release+flight(t)-age,far=Math.hypot(pos.x-t.to.x,pos.z-t.to.z)
  return {...act,x:t.to.x,z:t.to.z,run:true,lead:true,speed:left>.05?Math.min(7.5,Math.max(1.2,far/left)):7.5,hop:leap(t,now)}
 }
 if(c.phase==='grab')return {...act,pose:still(.3,.5,{nod:.85*sin(PI*Math.min(1,since/.42)),bob:-.24*sin(PI*Math.min(1,since/.42))})}
 if(c.phase==='back')return {...act,...away(pos,owner,1.3),run:true,lead:true,speed:home(pos,owner,5),hop:Math.max(leap(t,now),.1*Math.max(0,sin(since*9)))}
 // Bow to hand it over, then two proud hops.
 const bow=sin(PI*Math.min(1,since/.6)),joy=since>.7?Math.abs(sin((since-.7)*PI*2)):0
 return {...act,yaw:face(pos,owner),pose:still(.3+1.5*joy,.3,{nod:.5*bow,bob:-.14*bow,hop:.42*joy})}
}
// Lanes on both sides of the winner's way home, then a half circle round the owner.
const lanes=[-1,1,-2,2],seats=[-.95,.95,-1.75,1.75]
/** The others run along, gather round and cheer. */
function follower(t:Throw,c:Chase,{place,pos,spot,order}:Runner,owner:Owner,now:number):Act{
 const age=now-t.start,act:Act={...pos,yaw:face(pos,toyAt(t,now)),run:false,roll:0,hop:0}
 const k=(order??(place-t.first+4)%5)%lanes.length,lag=.12+k*.07,way=face(owner,t.to)
 if(age<release+lag)return {...act,...spot,yaw:face(spot,t.to),pose:still(.3,.3,{bob:-.08*ramp(age/.2),nod:-.08})}
 const out=c.phase==='chase'||c.phase==='grab',side=lanes[k]!*1.05,back=1.5+.35*Math.abs(lanes[k]!),a=way+seats[k]!
 const goal=out?{x:t.to.x-back*sin(way)+side*cos(way),z:t.to.z-back*cos(way)-side*sin(way)}:{x:owner.x+1.75*sin(a),z:owner.z+1.75*cos(a)}
 if(Math.hypot(goal.x-pos.x,goal.z-pos.z)>.12)return {...act,...goal,run:true,speed:out?4.2+.25*k:home(pos,owner,4.2+.25*k),hop:out?.12*Math.max(0,sin(now*8+place)):0}
 const joy=Math.abs(sin((now-c.since)*PI*1.7+place))
 return {...act,yaw:out?act.yaw:face(pos,owner),pose:still(.4+1.2*joy,.2,{hop:.2*joy})}
}
export function fetchAct(t:Throw,c:Chase,runner:Runner,owner:Owner,now:number,floor:Floor):Act{
 const act=(runner.place===t.first?winner:follower)(t,c,runner,owner,now)
 return floor(act.x,act.z)===null?{...act,...runner.pos}:act
}
