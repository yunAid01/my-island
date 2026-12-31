import type {ParkSeat} from '../../homestead/park-seats.ts'
import type {Spot} from '../../homestead/wild-shore.ts'
import {smooth} from '../../smooth.ts'

// 복슬 버스터미널 on the white quay of 리스항구, west of the pier: a domed hall
// where the captains' houses stood, and beside the pier a yard with three bays,
// noses to the sea. A bus comes in along the north, passes its bay and leaves
// along the water, so none ever has to reverse. World metres.
export const hall={x:-27.5,z:90.8,wide:5.2,deep:2.2,booth:-1.5} as const
export const bays=[-9.7,-13.9,-18.1] as const
export const standZ=90.4
const north=85.6,sea=94.8
/** The yard in front of the pier, and the strip that joins it to the hall. */
export const yard={left:-20.2,right:-1.5,back:84.2,front:96.85} as const
export const yardLink={left:-22.4,right:-20.2,back:88.7,front:96.85} as const
const deck=-.56,lift=.29
/** Level with the pier by the water; in the north-west it meets the lawn. */
export const yardLevel=(x:number,z:number)=>deck+lift*smooth(-15.1,-17,x)*smooth(94.6,92.6,z)
export function depotGround(x:number,z:number):number|undefined{
 const u=x-hall.x,v=z-hall.z
 if(Math.abs(u)<=hall.wide+.1&&v>=-hall.deep-.1&&v<hall.deep+.72)return depotWall(u,v)?undefined:v<hall.deep+.3?deck+lift:deck+lift/2
 // The terrace of the lookout goes on where the yard ends.
 return [yard,yardLink].some(r=>x>=r.left&&x<=r.right&&z>=r.back&&z<=r.front-.25)&&!(x>-6.9&&z>96.22)?yardLevel(x,z):undefined
}
export const depotSolid=(x:number,z:number)=>[yard,yardLink].some(r=>x>=r.left&&x<=r.right&&z>=r.back&&z<=r.front)
/** A platform lies to the left of each bus, where its door is. */
export const platform={from:88,to:92,half:.65,off:2.1} as const
export const shelter={z:89.9,half:1.15,back:.38} as const
const arc=(x:number,z:number,r:number,from:number,to:number):Spot[]=>Array.from({length:9},(_,i)=>{const a=(from+(to-from)*i/8)*Math.PI;return [x+Math.cos(a)*r,z+Math.sin(a)*r]})
/** From the bay along the water and up to the level crossing, on its right. */
export const wayOut=(k:number,right:number):Spot[]=>{
 const x=bays[k]!
 return [[x,standZ],...arc(x+3.4,sea-3.4,3.4,1,.5),...arc(-7.3,sea-3.2,3.2,.5,.06),[-3.9,89.4],[-3.1,87],[-1.1,84.9],[.6,83.4],[.5+right,81.6],[.5+right,80.6]]
}
/** From the crossing along the north side and into the bay. */
export const wayIn=(k:number,right:number):Spot[]=>{
 const x=bays[k]!
 return [[.5-right,80.6],[.5-right,81.8],...arc(-3.4,82.7,2.9,.08,.5),...arc(x+2.9,north+2.9,2.9,1.5,1),[x,standZ]]
}
/** The tall sign one sees from the crossing, before the first platform. */
export const yardSign={x:-6,z:87.5} as const
const {wide,deep,booth}=hall
export const waitingBench={x:1.5,z:-1.5,half:2.5} as const
/** The columns of the open front and of the side by the yard. */
export const columns:readonly Spot[]=[[booth+.15,deep],[.85,deep],[3,deep],[wide-.12,deep],[wide-.12,-.05]]
// Walls, counter and bench, seen from the middle of the hall.
const walls:readonly (readonly [number,number,number,number])[]=[
 [-wide-.1,wide+.1,-deep-.1,-deep+.3],[-wide-.1,booth+.1,-deep,deep-.2],[wide-.25,wide+.1,-deep-.1,-deep+.5],
 [waitingBench.x-waitingBench.half-.1,waitingBench.x+waitingBench.half+.1,-deep,-1.2]
]
function depotWall(u:number,v:number){return walls.some(([a,b,c,d])=>u>a-.2&&u<b+.2&&v>c-.2&&v<d+.2)||columns.some(([a,c])=>Math.hypot(u-a,v-c)<.36)}
const near=(x:number,z:number,m:number)=>x>hall.x-wide-.3-m&&x<yard.right+m&&z>yard.back-.3-m&&z<yard.front+m
export function depotBlocked(x:number,z:number){
 if(!near(x,z,0))return false
 if(depotWall(x-hall.x,z-hall.z)||Math.hypot(x-yardSign.x,z-yardSign.z)<.35)return true
 return bays.some(b=>Math.abs(x-b-platform.off-shelter.back)<.3&&Math.abs(z-shelter.z)<shelter.half+.15)
}
/** Beside the hall or a bay, where drivers and the counter are spoken to. */
export const depotNear=(x:number,z:number)=>near(x,z,0)
export const ticketSpot={x:hall.x+(booth-wide)/2,z:hall.z+deep+.85} as const
export const depotReserved=(x:number,z:number,margin=0)=>x>yard.left-margin&&x<yard.right+margin&&z>yard.back-.4-margin&&z<yard.front+margin
/** Seats: five in the hall and two under the dome of every platform. */
export const depotSeats:readonly ParkSeat[]=[
 ...[-1.8,-.9,0,.9,1.8].map(d=>({x:hall.x+waitingBench.x+d,z:hall.z+waitingBench.z+.06,yaw:0,y:.1})),
 ...bays.flatMap(b=>[-.55,.55].map(d=>({x:b+platform.off+shelter.back-.08,z:shelter.z+d,yaw:-Math.PI/2,y:.1})))
]
