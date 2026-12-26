// What the five neighbours do when they are not having tea: meet a friend on
// the big square, sit down in the shade, run a happy lap, go home for a while,
// fish at the pond, have a picnic or spend an afternoon in the pool. Twenty-four two-minute cycles on
// the shared clock, so both players always find the same people in one place.
export type Spot={x:number,z:number}
export type Outing=
 |{kind:'meet',friend:number,at:Spot}
 |{kind:'rest',at:Spot,yaw:number,nap:boolean}
 |{kind:'run',lap:readonly Spot[]}
 |{kind:'home',leg:number,legs:number,night:boolean}
 |{kind:'trip',friend:number,at:Spot,look:Spot,via:readonly Spot[],place:Place,leg:number,legs:number}
export type Place='pond'|'pool'|'picnic'
export const cycles=24,cycleSeconds=120
type Meeting={pair:readonly [number,number],at:readonly [Spot,Spot]}
// Friends stand 1.7 apart and look at each other.
const beside=(x:number,z:number,turn=0):readonly [Spot,Spot]=>[{x:x-.85*Math.cos(turn),z:z+.85*Math.sin(turn)},{x:x+.85*Math.cos(turn),z:z-.85*Math.sin(turn)}]
// Five places to stop for a talk, all on the big square.
const west=beside(-4.6,-4.2),east=beside(4,-5.4,.3),south=beside(1.6,4.4,-.3),north=beside(-3.6,-14.8,.3),rim=beside(4.2,-14.6,-.3)
export const meetings:readonly (readonly Meeting[])[]=[
 [],
 [{pair:[3,2],at:east}],
 [{pair:[0,1],at:west}],
 [{pair:[3,4],at:rim}],
 [{pair:[3,0],at:west},{pair:[2,4],at:east}],
 [{pair:[1,2],at:north}],
 [],
 [{pair:[0,4],at:west}],
 [{pair:[0,1],at:north}],
 [],
 [{pair:[1,4],at:south},{pair:[3,2],at:north}],
 [{pair:[1,2],at:south},{pair:[3,0],at:north}],
 [{pair:[3,2],at:east}],
 [{pair:[1,2],at:south}],
 [{pair:[3,1],at:rim}],
 [{pair:[0,2],at:west}],
 [{pair:[2,4],at:east},{pair:[3,0],at:north}],
 [{pair:[1,2],at:north}],
 // The last six leave room for the trips below.
 [],
 [],
 [],
 [],
 [{pair:[3,0],at:north}],
 [{pair:[2,4],at:east},{pair:[3,0],at:north}]
]
// Everyone goes home once in a while, one or two at a time.
const visitsHome=[{who:3,start:6,legs:4},{who:2,start:6,legs:3},{who:0,start:12,legs:3},{who:4,start:12,legs:4},{who:1,start:20,legs:3}] as const
// From midnight to six on the island clock the square is empty.
const nightLegs=180
const nightLeg=(cycle:number)=>((cycle+270)%720+720)%720
// Outings to one place for both, some of them longer than a single cycle. The
// far ones list the corners of the road so nobody has to search for the way.
type Trip={pair:readonly [number,number],start:number,legs:number,place:Place,at:readonly [Spot,Spot],look:readonly [Spot,Spot],via:readonly [readonly Spot[],readonly Spot[]]}
export const picnicSpot={x:-9,z:14}
const pondHeart={x:14.55,z:21.5}
export const trips:readonly Trip[]=[
 {pair:[0,1],start:19,legs:1,place:'pond',at:[{x:9.42,z:17.3},{x:8.09,z:19.31}],look:[pondHeart,pondHeart],via:[[{x:1.8,z:9},{x:4,z:16.7}],[{x:4.4,z:8},{x:4.6,z:15.6}]]},
 {pair:[0,2],start:20,legs:1,place:'picnic',at:[{x:-12.52,z:23},{x:-10.48,z:23}],look:[{x:-10.48,z:23},{x:-12.52,z:23}],via:[[{x:-10.8,z:8},{x:-10.8,z:18.5}],[{x:-9,z:8},{x:-9,z:18.5}]]},
 {pair:[3,4],start:18,legs:3,place:'pool',at:[{x:-17.6,z:109.9},{x:-17.6,z:112.3}],look:[{x:-17.6,z:112.3},{x:-17.6,z:109.9}],via:[
  [{x:1.7,z:8},{x:2,z:16},{x:1.2,z:24},{x:-2.2,z:34},{x:-4.1,z:44},{x:-.9,z:55},{x:-.9,z:84.3},{x:-.9,z:102.9},{x:-12.2,z:105.4},{x:-12,z:108.6}],
  [{x:5.2,z:-6.4},{x:4.4,z:0},{x:3.6,z:8},{x:3.9,z:16},{x:3.1,z:24},{x:-.4,z:34},{x:-2.3,z:44},{x:.9,z:55},{x:.9,z:84.3},{x:.9,z:104.2},{x:-11.6,z:106.2},{x:-11.9,z:109.6}]]}
]
const rests:Record<string,Outing>={
 '1/4':{kind:'rest',at:{x:12.4,z:-14.4},yaw:-.8,nap:true},
 '2/2':{kind:'rest',at:{x:14.6,z:-1.6},yaw:-1.1,nap:false},
 '5/0':{kind:'rest',at:{x:-14.6,z:-2.4},yaw:1.2,nap:true},
 '5/4':{kind:'rest',at:{x:12.4,z:-14.4},yaw:-.8,nap:false},
 '4/1':{kind:'run',lap:[{x:10.8,z:.8},{x:4,z:4.2}]},
 '5/3':{kind:'run',lap:[{x:-10.2,z:-13},{x:-5.4,z:-12}]}
}
export const cycleOf=(seconds:number)=>Math.floor(seconds/cycleSeconds)
const slot=(cycle:number)=>((cycle%cycles)+cycles)%cycles
export function outing(i:number,cycle:number):Outing|undefined{
 const k=slot(cycle),late=nightLeg(cycle)
 if(late<nightLegs)return {kind:'home',leg:late,legs:nightLegs,night:true}
 for(const {who,start,legs} of visitsHome)if(who===i&&k>=start&&k<start+legs)return {kind:'home',leg:k-start,legs,night:false}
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
