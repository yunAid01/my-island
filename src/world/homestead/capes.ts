import {span} from '../scale.ts'
import {smooth} from '../smooth.ts'

// Four round islands about the first one, one for each home. World
// metres. The first shoreline keeps its own numbers in home.ts, because saved
// flowers and mushrooms count along it.
type Round=readonly [dx:number,dz:number,r:number]
type Cape={x:number,z:number,r:(a:number)=>number,lobes:readonly Round[],bays:readonly Round[]}
// No two shores alike. Lobes are headlands, spits and islets that melt into the
// round middle; bays are bitten out of it. The plots and roads stay on the grass.
export const capes:readonly Cape[]=[
 // A long hook of sand that shelters a sunset cove.
 {x:-134,z:70,r:a=>30+1.6*Math.sin(2*a+.6)+1.1*Math.sin(5*a),
  lobes:[[-17,-20,10],[-29,-4,7],[-6,30,11.5],[-18,36.5,7.5],[-28,37,5],[24,14,9]],bays:[[-34,18,12],[4,-35,10]]},
 // Two broad headlands with a beach between them, and an islet off the point.
 {x:133,z:70,r:a=>29.5+1.4*Math.cos(3*a)+.9*Math.sin(7*a),
  lobes:[[23,-17,14],[33,-24,7],[20,24,14],[28,34,7.5],[39.5,7,3],[-16,24,9]],bays:[[37,5,10.5],[2,39.5,10.5],[4,-33,8]]},
 // A heart, best seen on the map: two round shoulders and a point to the south.
 {x:-135,z:-47,r:()=>25,
  lobes:[[-14,-11,20],[14,-11,20],[-7,12,18.5],[7,12,18.5],[0,24,13],[0,33,6]],bays:[[0,-37,12]]},
 // Rocky fingers round a deep creek, with a crescent bar in the north-east.
 {x:136,z:-47,r:a=>29.5+2*Math.cos(5*a+.8)+1.2*Math.sin(9*a),
  lobes:[[-13,-26,8],[11,-29,9],[21,-30,7],[29.5,-26,5.5],[35.5,-18.5,4],[25,18,11],[8,31,8.5],[-17,16,6]],bays:[[31,-8,7.5],[-1,-38,8.5],[19,35,8]]}
]
const join=(a:number,b:number,k:number)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25}
const shoreScale=1.18
function shore(c:Cape,x:number,z:number){
 const u=(x-c.x)/shoreScale,v=(z-c.z)/shoreScale
 if(Math.abs(u)>56||Math.abs(v)>56)return 30-Math.hypot(u,v)
 let d=c.r(Math.atan2(v,u))-Math.hypot(u,v)
 for(const [a,b,r] of c.lobes)d=join(d,r-Math.hypot(u-a,v-b),8)
 for(const [a,b,r] of c.bays)d=-join(-d,r-Math.hypot(u-a,v-b),6)
 return d*shoreScale
}
// Metres inside the shore of the nearest home island, negative at sea.
export const capeGap=(x:number,z:number)=>Math.abs(x)<52?-99:Math.max(...capes.map(c=>shore(c,x,z)))
// How far the first island gives way to the sea between it and the homes: a
// strait all along their shores, and the old far bank of the river.
export const strait=(x:number,z:number,gap=capeGap(x,z))=>{
 const beach=(d:number)=>.42*smooth(-9,-3,d)+.28*smooth(-3,3,d)+1.9*smooth(1,12,d)
 return Math.max(beach(gap+17),beach(x-97-2.6*Math.sin(z*.13)),beach((-83-x)*1.6))
}
// Terrain units, on the same beach profile as the first shore.
function capeHeight(gap:number){
 const d=-gap/span
 return -.42*smooth(-1.5,-.9,d)-.28*smooth(-.9,.12,d)-2.3*smooth(0,3.3,d)
}
// Dig the strait out of the first island and join the homes to the sea bed
// without a crease where they meet.
export function withCapes(land:number,x:number,z:number){
 if(Math.abs(x)<52)return land
 const gap=capeGap(x,z),first=land-Math.max(0,Math.min(1,(land+2.2)/2.2))*strait(x,z,gap),cape=capeHeight(gap)
 if(cape<-2.6)return first
 const k=.35,h=Math.max(k-Math.abs(first-cape),0)/k
 return Math.min(Math.max(first,cape)+h*h*k*.25,Math.max(first,cape,0))
}
