import {frontPort,hillPort} from '../shops/port-names.ts'
import {frontBerth,hillBerth,legLength,legs,sailAt,ship} from './route.ts'

// Like the island train, the ships need no messages: every player works out
// where they are from the shared clock. Two ships take turns, half a round
// apart: when one reaches the front harbour, the one at 언덕항구 casts off.
export type Port='hill'|'front'
export const portNames:Record<Port,string>={hill:hillPort,front:frontPort}
export const frontRest=22
/** Like a railway: from either harbour a ship leaves every 150 seconds. */
export const turnTime=150
export const everyText='유람선 '+Math.floor(turnTime/60)+'분 '+turnTime%60+'초마다'
// Eases away, holds its cruise and eases in again.
// The way down takes exactly one interval; its pace follows from that.
const down=legs[0],slow=down.ease/2*(turnTime-Math.sqrt(turnTime**2-4*legLength(0)/down.ease))
const runs=legs.map((l,i)=>{const length=legLength(i as 0|1),cruise=i?l.cruise:slow,ramp=cruise/l.ease;return {length,ramp,cruise,time:length/cruise+ramp}})
export const legTimes=runs.map(r=>r.time) as [number,number]
export const hillRest=turnTime-frontRest-legTimes[1]
function distance(leg:0|1,t:number){
 const {length,ramp,time,cruise}=runs[leg]!,{ease}=legs[leg]
 if(t<ramp)return ease*t*t/2
 if(t>time-ramp)return length-ease*(time-t)**2/2
 return cruise*(t-ramp/2)
}
export type Sailing={x:number,z:number,yaw:number,speed:number,port?:Port,next:Port,left:number}
/** Ship 0 or 1 at a shared second. `left` counts to casting off or arriving. */
export function shipAt(i:number,seconds:number):Sailing{
 const round=turnTime*2,t=(((seconds+i*turnTime)%round)+round)%round
 const under=(leg:0|1,s:number,next:Port):Sailing=>{
  const {time,cruise}=runs[leg]!,{ease}=legs[leg]
  return {...sailAt(leg,distance(leg,s)),speed:Math.min(cruise,ease*s,ease*Math.max(0,time-s)),next,left:time-s}
 }
 if(t<turnTime)return under(0,t,'front')
 const s=t-turnTime
 if(s<frontRest)return {...frontBerth,speed:0,port:'front',next:'hill',left:frontRest-s}
 if(s<frontRest+legTimes[1])return under(1,s-frontRest,'hill')
 return {...hillBerth,speed:0,port:'hill',next:'front',left:turnTime-s}
}
/** The ship lying at a port now, or the next one and how long it still takes. */
export function callAt(port:Port,seconds:number){
 const ships=[0,1].map(i=>({i,now:shipAt(i,seconds)})),here=ships.find(s=>s.now.port===port)
 if(here)return {ship:here.i,wait:0,left:here.now.left}
 return ships.map(({i,now})=>({ship:i,wait:now.next===port?now.left+(now.port===undefined?0:legTimes[now.next==='front'?0:1]):Infinity,left:0})).sort((a,b)=>a.wait-b.wait)[0]!
}
// The stern terrace on the sun deck: a bench for every friend, looking to port,
// which is the side the island is on all the way round. The second bench seats
// three, the fifth friend in its middle.
export const benchLong=[2.9,3.2] as const
export const benches=[-13.4,-12,-9.8,-7.6,-8.7].map(z=>({x:1.25,y:ship.deck+.62,z,yaw:Math.PI/2})) as readonly {x:number,y:number,z:number,yaw:number}[]
export type Place={x:number,y:number,z:number,yaw:number}
/** How she nods and rolls; `push` is her speed in tens of metres a second. */
export const tilt=(i:number,seconds:number,push=0)=>({nod:.007*Math.sin(seconds*.62+i)-.006*push,roll:.014*Math.sin(seconds*.85+i*2)})
/** A place on board, carried along; the ship rides the swell a little. */
export function aboard(i:number,seconds:number,q:Place):Place{
 const s=shipAt(i,seconds),c=Math.cos(s.yaw),k=Math.sin(s.yaw),{nod,roll}=tilt(i,seconds,s.speed/10)
 // Small angles, in the order the model turns: roll first, then the nod.
 const x=q.x-q.y*roll,h=q.y+q.x*roll,z=q.z+h*nod
 return {x:s.x+x*c+z*k,y:ship.sea+swell(i,seconds)+h-q.z*nod,z:s.z-x*k+z*c,yaw:s.yaw+q.yaw}
}
/** The other way round: a place in the world as seen from the ship. */
export function onBoard(i:number,seconds:number,p:{x:number,y:number,z:number}){
 const s=shipAt(i,seconds),c=Math.cos(s.yaw),k=Math.sin(s.yaw),x=p.x-s.x,z=p.z-s.z
 return {x:x*c-z*k,y:p.y-ship.sea-swell(i,seconds),z:x*k+z*c}
}
export const swell=(i:number,seconds:number)=>.11*Math.sin(seconds*.7+i*2)
export const riderSeat=(role:number)=>benches[role]??benches[4]!
/** Pets sit on the planks in front of their friend's bench. */
export const petSeat=(role:number,index:number):Place=>{const b=riderSeat(role);return {x:b.x+(index>1?1.62:1),y:ship.deck+.02,z:b.z+(index===4?0:index%2?.36:-.36),yaw:Math.PI/2}}
/** Which ship someone on the sea is aboard, judged by where they are. */
export function shipNear(x:number,z:number,seconds:number,reach=26){
 const near=[0,1].map(i=>{const s=shipAt(i,seconds);return {i,d:Math.hypot(s.x-x,s.z-z)}}).sort((a,b)=>a.d-b.d)[0]!
 return near.d<reach?near.i:undefined
}
