import {nearLines} from '../land/near.ts'
import type {ParkSeat} from '../homestead/park-seats.ts'

// 꾸익 온천 takes the whole low cape under the northern cliff, the far north of the
// island: the bath house by the road from the fishing pier, a foot bath across the
// road from it, and all the land beyond as one garden of open-air baths with no
// fence towards the sea. World metres.
export const bathHouse={x:-11.6,z:-170.8,w:4.5,d:2.9} as const
/** Rock baths: oval basins raised above the lawn, never dug into it. The great one first. */
export const rockBaths=[
 {x:-17.5,z:-191.6,w:11,d:5.4,rim:.52,water:.4},
 {x:-31.9,z:-187.2,w:4.6,d:3.2,rim:.52,water:.4}
] as const
export type RockBath=(typeof rockBaths)[number]
/** A heap of boulders with a lantern on it, in the middle of the great bath. */
export const islet={x:-18.4,z:-191.9,r:1.15} as const
/** Round tubs of cypress with yuzu floating in them. */
export const tubs=[{x:-3.4,z:-185.4},{x:-1.6,z:-189},{x:-1.2,z:-193.2}] as const
export const tub={r:1.5,rim:.72,water:.6} as const
export const footBath={x:-24.5,z:-166.5,w:.85,d:2.4,rim:.44,water:.34,bench:1.3} as const
export const restBench={x:-4.8,z:-196.2,half:1.2,deep:.5,top:.5} as const
export const gate={x:-19.5,z:-180.5,half:1.05} as const
// Bamboo along the front only, from the red maple to the eastern shore.
export const fences=[
 [[-34,gate.z],[gate.x-gate.half-.2,gate.z]],
 [[gate.x+gate.half+.2,gate.z],[-2.6,gate.z],[.2,-183]]
] as const
export const stoneLamps=[[-22.4,-182.7],[-16.6,-182.7],[-30.2,-194.4],[-6.6,-184.2],[-36.6,-191.6],[2.2,-190.8]] as const
/** Spur of the cape's road to the house door. */
export const bathLanes=[
 [[-15.2,-166],[-12.8,-166.2],[bathHouse.x,-167],[bathHouse.x,bathHouse.z+bathHouse.d+.1]]
] as const
/** Where the stepping stones run, from the gate to every bath and on to the look-out, and from the road to the foot bath. */
export const steps=[
 [[gate.x,-182.4],[-19.7,-184.4],[-24,-184.2],[-26,-186.4]],
 [[-18.7,-184.6],[-14,-184.9],[-10,-186.4],[-6.9,-187.5],[-5.1,-190.4],[-4.3,-194.4],[.4,-195.7],[3,-195.4]],
 [[-18.4,-168.4],[-20.2,-167.2],[-22,-166.5]]
] as const

export type BathSeat=ParkSeat&{bath:true,out:{x:number,z:number}}
// Feet a little under the lawn: hips rest on the ledge and the water comes up to the chest.
const under=-.27
function round(c:{x:number,z:number},w:number,d:number,angles:readonly number[],inset:number,y:number):BathSeat[]{
 return angles.map(deg=>{
  const a=deg*Math.PI/180,s=Math.sin(a),k=Math.cos(a)
  return {x:c.x+(w-inset)*s,z:c.z+(d-inset)*k,yaw:Math.atan2(-(w-inset)*s,-(d-inset)*k),y,bath:true as const,out:{x:c.x+(w+.62)*s,z:c.z+(d+.62)*k}}
 })
}
const [great,small]=rockBaths
export const bathSeats:readonly BathSeat[]=[
 ...round(great,great.w,great.d,[14,38,64,112,138,158,204,226,250,288,316,340],1.12,under),
 ...round(small,small.w,small.d,[16,62,148,182,214,250,300],1.12,under),
 ...tubs.flatMap(c=>round(c,tub.r,tub.r,[0,120,240],.7,-.07))
]
export const bathBenchSeats:readonly ParkSeat[]=[
 ...[-.55,.55].map(s=>({x:restBench.x+s,z:restBench.z+.08,yaw:0,y:restBench.top-.4})),
 // Along both sides of the foot bath, shins in the warm water.
 ...[-1,1].flatMap(side=>[-1.5,0,1.5].map(v=>({x:footBath.x+side*footBath.bench,z:footBath.z+v,yaw:-side*Math.PI/2,y:.08,out:{x:footBath.x+side*2.2,z:footBath.z+v}})))
]

const inOval=(x:number,z:number,c:{x:number,z:number},w:number,d:number)=>((x-c.x)/w)**2+((z-c.z)/d)**2<1
const nearFence=nearLines(fences)
const posts=[gate.x-gate.half,gate.x+gate.half].map(x=>[x,gate.z] as const)
const beyond=(x:number,z:number,margin=0)=>x<-39-margin||x>5+margin||z<-200-margin||z>-179+margin
const atFootBath=(x:number,z:number,margin:number)=>Math.abs(x-footBath.x)<footBath.bench+.35+margin&&Math.abs(z-footBath.z)<footBath.d+.1+margin
export function bathBlocked(x:number,z:number){
 if(beyond(x,z))return atFootBath(x,z,.1)
 return rockBaths.some(b=>inOval(x,z,b,b.w+.25,b.d+.25))||tubs.some(c=>Math.hypot(x-c.x,z-c.z)<tub.r+.28)||
  Math.abs(x-restBench.x)<restBench.half+.2&&Math.abs(z-restBench.z)<restBench.deep+.15||
  nearFence(x,z,.3)||posts.some(([a,b])=>Math.hypot(x-a,z-b)<.4)||stoneLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.52)
}
/** All of the garden belongs to the bath: nobody's ornaments or beds go between the pools. */
export const bathReserved=(x:number,z:number,margin=0)=>inBathGarden(x,z,margin)||atFootBath(x,z,.6+margin)||nearFence(x,z,.35+margin)
export const inBathGarden=(x:number,z:number,margin=0)=>x>-37.5-margin&&x<3+margin&&z>-199-margin&&z<gate.z+margin
