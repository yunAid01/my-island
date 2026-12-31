import {farmFields} from './fields.ts'

// Where fruit grows and where crops grow, in world metres. The orchard is a
// mown lawn inside a clipped hedge, the farm is bare earth.
// Hedges stand only on land that was always kept free of
// saved beds and ornaments, so nothing anybody planted has to move.
type Line=readonly [x:number,z:number,toX:number,toZ:number]
export const orchardGround={left:-40.1,right:-23.8,back:-11.4,front:11.75,road:-25.25,kerb:.1} as const
// The gate looks down the lane from the plaza; the lane itself is the
// orchard's edge north of it, so no hedge runs along the kerb there.
export const orchardArch={x:-23.8,z:1.4,half:1.3} as const
const {left,right,back,front}=orchardGround,gate=1.2
export const orchardGates=[[-29,front,0],[-29,back,0],[left,0,1]] as const
export const orchardHedges:readonly Line[]=[
 [right,orchardArch.z+orchardArch.half+.35,right,front],
 [-29+gate,front,right,front],[left,front,-29-gate,front],
 [left,gate,left,front],[left,back,left,-gate],
 [left,back,-29-gate,back],[-29+gate,back,-26,back]
]
// Bare earth under both halves of the farm.
export const farmyards=farmFields.map(f=>({x:f.x,z:f.z,w:f.half+.5,d:6.4}))
// The straw man and the little windmill look over the beds from the verge.
export const farmFigures={scarecrow:[-21.4,24.9],windmill:[-10.6,12.4]} as const
export const onFarmyard=(x:number,z:number)=>farmyards.some(y=>Math.abs(x-y.x)<y.w&&Math.abs(z-y.z)<y.d)
// No giant meadow flower comes up through a bed or under a fruit tree.
export const onGrowingGround=(x:number,z:number)=>onFarmyard(x,z)||x>left-1&&x<right+1&&z>back-1&&z<front+1
const beside=([x,z,u,v]:Line,p:number,q:number,r:number)=>p>x-r&&p<u+r&&q>z-r&&q<v+r
export function growingBlocked(x:number,z:number){
 if(x<-42||x>30||z<-13||z>26)return false
 return orchardHedges.some(l=>beside(l,x,z,.42))||Object.values(farmFigures).some(([a,b])=>Math.hypot(x-a,z-b)<.34)||
  [-1,1].some(s=>Math.hypot(x-orchardArch.x,z-orchardArch.z-s*orchardArch.half)<.34)
}
