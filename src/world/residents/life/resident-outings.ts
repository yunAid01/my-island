// What the five neighbours do when they are not having tea: meet a friend for
// a chat, sit down in the shade, or run a happy lap. Eighteen two-minute cycles on
// the shared clock, so both players always find the same people in one place.
export type Spot={x:number,z:number}
export type Outing=
 |{kind:'meet',friend:number,at:Spot}
 |{kind:'rest',at:Spot,yaw:number,nap:boolean}
 |{kind:'run',lap:readonly Spot[]}
export const cycles=18,cycleSeconds=120
type Meeting={pair:readonly [number,number],at:readonly [Spot,Spot]}
// Friends stand 1.7 apart and look at each other.
const beside=(x:number,z:number,turn=0):readonly [Spot,Spot]=>[{x:x-.85*Math.cos(turn),z:z+.85*Math.sin(turn)},{x:x+.85*Math.cos(turn),z:z-.85*Math.sin(turn)}]
export const meetings:readonly (readonly Meeting[])[]=[
 [],
 [{pair:[2,3],at:beside(11.6,1.6)}],
 [{pair:[0,1],at:beside(-13.2,2.2)}],
 [{pair:[4,3],at:beside(1.9,6.6)}],
 [{pair:[4,0],at:beside(-15.4,2.4)},{pair:[2,3],at:beside(12.4,3.2,.5)}],
 [{pair:[1,2],at:beside(-1.9,6.9)}],
 [],
 [{pair:[0,3],at:beside(-1.9,6.9)}],
 [{pair:[0,1],at:beside(-13.2,2.2)}],
 [{pair:[4,3],at:beside(1.9,6.6)}],
 [{pair:[4,1],at:beside(-15.4,2.4)},{pair:[2,3],at:beside(12.4,3.2,.5)}],
 [{pair:[1,2],at:beside(-1.9,6.9)}],
 [],
 [{pair:[2,3],at:beside(11.6,1.6)}],
 [{pair:[1,3],at:beside(1.9,6.6)},{pair:[0,2],at:beside(-1.9,6.9)}],
 [{pair:[4,3],at:beside(1.9,6.6)}],
 [{pair:[4,2],at:beside(-15.4,2.4)},{pair:[0,3],at:beside(12.4,3.2,.5)}],
 [{pair:[1,2],at:beside(-1.9,6.9)}]
]
const rests:Record<string,Outing>={
 '1/4':{kind:'rest',at:{x:-24.4,z:3.4},yaw:.5,nap:true},
 '2/2':{kind:'rest',at:{x:10.4,z:3.8},yaw:-.4,nap:false},
 '5/0':{kind:'rest',at:{x:-11.2,z:3.2},yaw:.35,nap:true},
 '5/4':{kind:'rest',at:{x:-25.2,z:-3.6},yaw:.8,nap:false},
 '4/1':{kind:'run',lap:[{x:-16.6,z:-7.4},{x:-11.5,z:-7.7}]},
 '5/3':{kind:'run',lap:[{x:18.6,z:2.9},{x:14.2,z:3.4},{x:12.2,z:1.4}]}
}
export const cycleOf=(seconds:number)=>Math.floor(seconds/cycleSeconds)
const slot=(cycle:number)=>((cycle%cycles)+cycles)%cycles
export function outing(i:number,cycle:number):Outing|undefined{
 const k=slot(cycle)
 for(const {pair,at} of meetings[k]!){
  const side=pair.indexOf(i)
  if(side>=0)return {kind:'meet',friend:pair[1-side]!,at:at[side]!}
 }
 return rests[k%6+'/'+i]
}
// Leave gently, keep one pace, arrive gently.
export function stroll(u:number,ramp=.12){
 const v=Math.max(0,Math.min(1,u)),top=1/(1-ramp)
 const at=v<ramp?top*v*v/(2*ramp):v>1-ramp?1-top*(1-v)**2/(2*ramp):top*(v-ramp/2)
 return {at,pace:Math.min(1,v/ramp,(1-v)/ramp)}
}
export const walkPace=1.7,runPace=3
