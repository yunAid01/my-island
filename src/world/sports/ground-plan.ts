import {curve} from '../homestead/curve.ts'
import type {Spot} from '../homestead/wild-shore.ts'
import {nearLines,nearPoints} from '../land/near.ts'
import {courtBlocked,courtReserved,courtRoad} from './courts.ts'

// What stands on the sports ground round the three courts. World metres; every
// yaw turns like a model that looks along +z, so 0 faces south.
export type Round={x:number,z:number,r:number}
/** Where the road ends round the winner's cup, and the look-out at the point. */
export const cupRound:Round={x:138,z:courtRoad.z,r:3.9},seaRound:Round={x:153,z:-109.6,r:2.8}
export const groundGate={x:70,z:courtRoad.z,yaw:Math.PI/2,half:1.95} as const
/** A straight or bending way with one point to every row of bricks. */
function rows(points:readonly Spot[],step=.38):Spot[]{
 const line=curve(points),at=[0]
 for(let i=1;i<line.length;i++)at.push(at[i-1]!+Math.hypot(line[i]![0]-line[i-1]![0],line[i]![1]-line[i-1]![1]))
 const n=Math.round(at.at(-1)!/step);let i=1
 return Array.from({length:n+1},(_,k):Spot=>{
  const s=at.at(-1)!*k/n;while(i<line.length-1&&at[i]!<s)i++
  const [a,b]=line[i-1]!,[c,d]=line[i]!,t=(s-at[i-1]!)/(at[i]!-at[i-1]!||1);return [a+(c-a)*t,b+(d-b)*t]
 })
}
// The road of the courts carries on the park's road from the kerb of the way to the lighthouse.
export const groundWays:readonly {line:readonly Spot[],half:number,across:number}[]=[
 {line:rows([[54.31,courtRoad.z],[cupRound.x-cupRound.r+.4,courtRoad.z]]),half:1.14,across:4},
 {line:rows([[cupRound.x+cupRound.r-.5,-105.4],[146,-107.6],[seaRound.x-seaRound.r+.35,-109.3]]),half:.95,across:4}
]
export const groundLamps:readonly Spot[]=[[61,-102.5],[78,-106.5],[91.5,-102.5],[104.6,-106.6],[124.6,-102.4],[131.4,-106.8],[142.6,-101.6],[149.4,-111.6]]
const {PI}=Math
/** x, z and yaw; seats are a metre wide each. */
export const groundBenches:readonly (readonly [number,number,number])[]=[[82.5,-107.1,0],[82.5,-101.9,PI],[107.2,-106.95,0],[126.6,-106.95,0],[104.4,-102.05,PI],[119.6,-102.05,PI],
 [156.4,-112.2,PI/2],[157,-109.6,PI/2],[156.4,-107,PI/2]]
/** Two steps of planks to watch from: at the short end of the futsal court and beside the hoops. */
export const stands=[{x:97.7,z:-93.9,yaw:PI/2},{x:133.3,z:-118,yaw:-PI/2}] as const
export const stand={half:4,deep:1.9,step:.42,rows:[.45,-.4]} as const
/** The wash stand with its row of taps. */
export const taps={x:88.6,z:-107.3,half:1.5} as const
/** Trees that can be felled and picked like all others: x, z and the fruit. */
export const groundTrees:readonly (readonly [number,number,number])[]=[[65.5,-97.5,0],[74,-90,4],[84.5,-93.5,2],[79.5,-112.6,5],[91,-88,1],[135.5,-128,3],[143.5,-124,6],[143,-93.5,7],[131,-89.6,0],[151.5,-101.6,4]]
type Seat={x:number,z:number,yaw:number,y?:number}
const turned=(x:number,z:number,yaw:number,side:number,forward:number):Seat=>({x:x+side*Math.cos(yaw)+forward*Math.sin(yaw),z:z-side*Math.sin(yaw)+forward*Math.cos(yaw),yaw})
export const groundSeats=(level:number):readonly Seat[]=>[
 ...groundBenches.flatMap(([x,z,yaw])=>[-.5,.5].map(s=>turned(x,z,yaw,s,.08))),
 ...stands.flatMap(o=>stand.rows.flatMap((f,i)=>[-3,-1.8,-.6,.6,1.8,3].map(s=>({...turned(o.x,o.z,o.yaw,s,f),y:level+i*stand.step}))))]
const boxes=[...groundBenches.map(([x,z,yaw])=>({x,z,yaw,w:.85,d:.35})),...stands.map(o=>({...o,w:stand.half,d:stand.deep/2})),{...taps,yaw:0,w:taps.half,d:.42}]
const inBox=(x:number,z:number,grow:number)=>boxes.some(b=>{const c=Math.abs(Math.cos(b.yaw)),s=Math.abs(Math.sin(b.yaw));return Math.abs(x-b.x)<c*b.w+s*b.d+grow&&Math.abs(z-b.z)<s*b.w+c*b.d+grow})
const nearLamp=nearPoints(groundLamps),nearTree=nearPoints(groundTrees),nearWay=nearLines(groundWays.map(w=>[w.line[0]!,...w.line.filter((_,i)=>i%8===4),w.line.at(-1)!]))
const cup=(x:number,z:number)=>Math.hypot(x-cupRound.x,z-cupRound.z),gatePost=nearPoints([-1,1].map(s=>[groundGate.x,groundGate.z+s*groundGate.half]))
export const sportsBlocked=(x:number,z:number)=>x>60&&(courtBlocked(x,z)||nearLamp(x,z,.34)||nearTree(x,z,.95)||gatePost(x,z,.5)||cup(x,z)<1.55||inBox(x,z,.2))
/** Kept free of ornaments, beds and trees. */
export const sportsReserved=(x:number,z:number,margin=0)=>x>54.3-margin&&(courtReserved(x,z,margin)||nearWay(x,z,1.4+margin)||nearLamp(x,z,.5+margin)||nearTree(x,z,1.9+margin)||gatePost(x,z,.6+margin)||
 cup(x,z)<cupRound.r+margin||Math.hypot(x-seaRound.x,z-seaRound.z)<seaRound.r+margin||inBox(x,z,.8+margin))
