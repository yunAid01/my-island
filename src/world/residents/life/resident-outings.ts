// What the five neighbours do when they are not having tea: meet a friend for
// a chat, sit down in the shade, run a happy lap, fish at the pond, have
// a picnic or spend an afternoon in the pool. Twenty-four two-minute cycles on
// the shared clock, so both players always find the same people in one place.
export type Spot={x:number,z:number}
export type Outing=
 |{kind:'meet',friend:number,at:Spot}
 |{kind:'rest',at:Spot,yaw:number,nap:boolean}
 |{kind:'run',lap:readonly Spot[]}
 |{kind:'trip',friend:number,at:Spot,look:Spot,via:readonly Spot[],place:Place,leg:number,legs:number}
export type Place='pond'|'pool'|'picnic'
export const cycles=24,cycleSeconds=120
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
 [{pair:[1,2],at:beside(-1.9,6.9)}],
 // The last six leave room for the trips below.
 [],
 [],
 [],
 [],
 [{pair:[1,3],at:beside(1.9,6.6)}],
 [{pair:[4,1],at:beside(-15.4,2.4)},{pair:[0,3],at:beside(1.9,6.6)}]
]
// Outings to one place for both, some of them longer than a single cycle. The
// far ones list the corners of the road so nobody has to search for the way.
type Trip={pair:readonly [number,number],start:number,legs:number,place:Place,at:readonly [Spot,Spot],look:readonly [Spot,Spot],via:readonly [readonly Spot[],readonly Spot[]]}
export const picnicSpot={x:-9,z:14}
const pondHeart={x:14.55,z:21.5}
export const trips:readonly Trip[]=[
 {pair:[0,1],start:19,legs:1,place:'pond',at:[{x:9.42,z:17.3},{x:8.09,z:19.31}],look:[pondHeart,pondHeart],via:[[],[]]},
 {pair:[0,2],start:20,legs:1,place:'picnic',at:[{x:-10.02,z:14},{x:-7.98,z:14}],look:[{x:-7.98,z:14},{x:-10.02,z:14}],via:[[],[]]},
 {pair:[3,4],start:18,legs:3,place:'pool',at:[{x:-17.6,z:104.9},{x:-17.6,z:107.3}],look:[{x:-17.6,z:107.3},{x:-17.6,z:104.9}],via:[
  [{x:8.9,z:18.7},{x:9.7,z:28.3},{x:2.5,z:63.5},{x:-1.5,z:84.3},{x:-1.5,z:102.9},{x:-12.4,z:105.6}],
  [{x:-22.3,z:31.4},{x:-10.3,z:49.8},{x:-9.5,z:71.4},{x:-2.9,z:97.8},{x:-2.9,z:104.2},{x:-12.4,z:107.3}]]}
]
const rests:Record<string,Outing>={
 '1/4':{kind:'rest',at:{x:-24.4,z:3.4},yaw:.5,nap:true},
 '2/2':{kind:'rest',at:{x:10.4,z:3.8},yaw:-.4,nap:false},
 '5/0':{kind:'rest',at:{x:-11.2,z:3.2},yaw:.35,nap:true},
 '22/0':{kind:'rest',at:{x:-11.2,z:3.2},yaw:.35,nap:false},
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
 for(const {pair,start,legs,place,at,look,via} of trips){
  const side=pair.indexOf(i)
  if(side>=0&&k>=start&&k<start+legs)return {kind:'trip',friend:pair[1-side]!,at:at[side]!,look:look[side]!,via:via[side]!,place,leg:k-start,legs}
 }
 return rests[k+'/'+i]??rests[k%6+'/'+i]
}
// Leave gently, keep one pace, arrive gently.
export function stroll(u:number,ramp=.12){
 const v=Math.max(0,Math.min(1,u)),top=1/(1-ramp)
 const at=v<ramp?top*v*v/(2*ramp):v>1-ramp?1-top*(1-v)**2/(2*ramp):top*(v-ramp/2)
 return {at,pace:Math.min(1,v/ramp,(1-v)/ramp)}
}
export const walkPace=1.7,runPace=3
