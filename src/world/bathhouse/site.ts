import {nearLines} from '../land/near.ts'
import type {ParkSeat} from '../homestead/park-seats.ts'

// 꾸익 온천 on the low cape under the northern cliff, the far north of the island:
// the bath house by the road from the fishing pier and, on the last lawn before
// the sea, an open-air bath whose garden has no fence towards the water. World metres.
export const bathHouse={x:-11.6,z:-170.8,w:4.5,d:2.9} as const
/** The rock bath: an oval basin raised above the lawn, never dug into it. */
export const rockBath={x:-30.1,z:-188.3,w:4.2,d:2.75,rim:.52,water:.4} as const
/** A round tub of cypress with yuzu floating in it. */
export const tub={x:-24.5,z:-185.7,r:1.3,rim:.72,water:.6} as const
export const restBench={x:-24.1,z:-194.1,half:1.2,deep:.5,top:.5} as const
export const gate={x:-21.3,z:-183,half:1.05} as const
// Bamboo along the front and down both sides, open to the north.
export const fences=[
 [[-19,-187.5],[-19,-183],[gate.x+gate.half+.2,gate.z]],
 [[gate.x-gate.half-.2,gate.z],[-34.1,-183],[-35.4,-184.4],[-35.4,-190.4]]
] as const
export const stoneLamps=[[-19.9,-193.7],[-34.1,-192.4],[-27.3,-184.2]] as const
/** Spurs of the cape's road to the house door and to the garden gate. */
export const bathLanes=[
 [[-15.2,-166],[-12.8,-166.2],[bathHouse.x,-167],[bathHouse.x,bathHouse.z+bathHouse.d+.1]],
 [[-19.4,-178.6],[-20.7,-180.2],[gate.x,-181.6],[gate.x,gate.z]]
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
export const bathSeats:readonly BathSeat[]=[
 ...round(rockBath,rockBath.w,rockBath.d,[18,52,152,190,224,262,302,342],1.12,under),
 ...round(tub,tub.r,tub.r,[0,120,240],.7,-.07)
]
export const bathBenchSeats:readonly ParkSeat[]=[-.55,.55].map(s=>({x:restBench.x+s,z:restBench.z+.08,yaw:0,y:restBench.top-.4}))

const inOval=(x:number,z:number,c:{x:number,z:number},w:number,d:number)=>((x-c.x)/w)**2+((z-c.z)/d)**2<1
const nearFence=nearLines(fences)
const posts=[gate.x-gate.half,gate.x+gate.half].map(x=>[x,gate.z] as const)
const beyond=(x:number,z:number,margin=0)=>x<-37-margin||x>-17+margin||z<-196-margin||z>-181+margin
export function bathBlocked(x:number,z:number){
 if(beyond(x,z))return false
 return inOval(x,z,rockBath,rockBath.w+.25,rockBath.d+.25)||Math.hypot(x-tub.x,z-tub.z)<tub.r+.28||
  Math.abs(x-restBench.x)<restBench.half+.2&&Math.abs(z-restBench.z)<restBench.deep+.15||
  nearFence(x,z,.3)||posts.some(([a,b])=>Math.hypot(x-a,z-b)<.4)||stoneLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.52)
}
export function bathReserved(x:number,z:number,margin=0){
 if(beyond(x,z,margin))return false
 return inOval(x,z,rockBath,rockBath.w+.5+margin,rockBath.d+.5+margin)||Math.hypot(x-tub.x,z-tub.z)<tub.r+.5+margin||
  Math.abs(x-restBench.x)<restBench.half+.4+margin&&Math.abs(z-restBench.z)<restBench.deep+.35+margin||
  nearFence(x,z,.35+margin)||stoneLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.6+margin)
}
export const inBathGarden=(x:number,z:number)=>x>-35.4&&x<-19&&z>-196.5&&z<gate.z
