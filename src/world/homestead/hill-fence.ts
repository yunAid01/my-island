import {nearLines} from '../land/near.ts'
import type {Spot} from './wild-shore.ts'

// The picket fence round the garden of the house on the hill. It runs along the
// three sides that lie on open lawn and ends at the railing of the cliff, which
// goes round the rest. Everybody walks in through one of the three gates.
export const hillFence={left:21.05,right:72.55,front:-107.25,west:-140.75,east:-145.72} as const
/** On the way to the door, and by the top of the sea stairs. Both lie on the west side. */
export const laneGate={x:hillFence.left,z:-128.6,yaw:Math.PI/2,half:1.95} as const
export const seaGate={x:hillFence.left,z:-134.3,yaw:Math.PI/2,half:1.2} as const
/** From the main road straight to the front of the house. */
export const roadGate={x:44,z:hillFence.front,yaw:0,half:1.2} as const
/** The short brick path through it, from the middle of the road. */
export const roadGateWay:readonly Spot[]=[[roadGate.x,-104.5],[roadGate.x,-109.4]]
const {left,right,front,west,east}=hillFence
/** Every stretch from one end post to the next. */
export const fenceRuns:readonly (readonly Spot[])[]=[
 [[left,west],[left,seaGate.z-seaGate.half]],
 [[left,seaGate.z+seaGate.half],[left,laneGate.z-laneGate.half]],
 [[left,laneGate.z+laneGate.half],[left,front]],
 [[left,front],[roadGate.x-roadGate.half,front]],
 [[roadGate.x+roadGate.half,front],[right,front]],
 [[right,front],[right,east]]
]
const beside=nearLines(fenceRuns),openings=nearLines([...[laneGate,seaGate].map((g):Spot[]=>[[g.x-1,g.z],[g.x+1,g.z]]),roadGateWay])
/** `width` is the thickness of the pickets with a shoulder beside them. */
export const hillFenceBlocked=(x:number,z:number,width=.27)=>x>20&&x<74&&z<-106&&beside(x,z,width)
/** Kept free of ornaments and beds: the fence itself and all ways in. */
export const hillFenceReserved=(x:number,z:number,margin=0)=>x>18&&x<76&&z<-104&&(beside(x,z,.45+margin)||openings(x,z,1.1+margin))
