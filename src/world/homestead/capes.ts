import {span} from '../scale.ts'
import {smooth} from '../smooth.ts'

// Four round headlands joined to the first island, one for each home. World
// metres. The first shoreline keeps its own numbers in home.ts, because saved
// flowers and mushrooms count along it.
type Round=readonly [dx:number,dz:number,r:number]
type Cape={x:number,z:number,r:(a:number)=>number,lobes:readonly Round[],bays:readonly Round[]}
// No two shores alike. Lobes are headlands, spits and islets that melt into the
// round middle; bays are bitten out of it. The plots and roads stay on the grass.
export const capes:readonly Cape[]=[
 // A long hook of sand that shelters a sunset cove.
 {x:-116,z:61,r:a=>30+1.6*Math.sin(2*a+.6)+1.1*Math.sin(5*a),
  lobes:[[-17,-20,10],[-29,-4,7],[-6,30,11.5],[-18,36.5,7.5],[-28,37,5],[24,14,9]],bays:[[-34,18,12],[4,-35,10]]},
 // Two broad headlands with a beach between them, and an islet off the point.
 {x:115,z:61,r:a=>29.5+1.4*Math.cos(3*a)+.9*Math.sin(7*a),
  lobes:[[23,-17,14],[33,-24,7],[20,24,14],[28,34,7.5],[39.5,7,3],[-16,24,9]],bays:[[37,5,10.5],[2,39.5,10.5],[4,-33,8]]},
 // A heart, best seen on the map: two round shoulders and a point to the south.
 {x:-117,z:-41,r:()=>25,
  lobes:[[-14,-11,20],[14,-11,20],[-7,12,18.5],[7,12,18.5],[0,24,13],[0,33,6]],bays:[[0,-37,12]]},
 // Rocky fingers round a deep creek, with a crescent bar in the north-east.
 {x:118,z:-41,r:a=>29.5+2*Math.cos(5*a+.8)+1.2*Math.sin(9*a),
  lobes:[[-13,-26,8],[11,-29,9],[21,-30,7],[29.5,-26,5.5],[35.5,-18.5,4],[25,18,11],[8,31,8.5],[-19,18,9]],bays:[[31,-8,7.5],[-1,-38,8.5],[19,35,8]]}
]
const join=(a:number,b:number,k:number)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25}
function shore(c:Cape,x:number,z:number){
 const u=x-c.x,v=z-c.z
 if(Math.abs(u)>56||Math.abs(v)>56)return 30-Math.hypot(u,v)
 let d=c.r(Math.atan2(v,u))-Math.hypot(u,v)
 for(const [a,b,r] of c.lobes)d=join(d,r-Math.hypot(u-a,v-b),8)
 for(const [a,b,r] of c.bays)d=-join(-d,r-Math.hypot(u-a,v-b),6)
 return d
}
// Metres inside the new shore, negative at sea. A sandy neck reaches the east
// garden and a sandbar lies off the river mouth.
export function capeGap(x:number,z:number){
 if(Math.abs(x)<52)return -99
 const t=Math.max(0,Math.min(1,(x-60)/40)),neck=13.5+2.6*Math.sin(x*.16)+1.4*Math.sin(x*.37)-Math.hypot(x-60-40*t,z-41-7*t)
 const bar=join(12.5+1.6*Math.sin(z*.3)-Math.hypot(x+94,z-Math.max(-9,Math.min(9,z))),6.5-Math.hypot(x+104,z-17),7)
 let first=Math.max(neck,bar),second=Math.min(neck,bar)
 for(const c of capes){
  const d=shore(c,x,z)
  if(d>first){second=first;first=d}else if(d>second)second=d
 }
 const h=Math.max(8-(first-second),0)/8
 return first+h*h*2
}
// Terrain units, on the same beach profile as the first shore.
export function capeHeight(x:number,z:number){
 const d=-capeGap(x,z)/span
 return -.42*smooth(-1.5,-.9,d)-.28*smooth(-.9,.12,d)-2.3*smooth(0,3.3,d)
}
// Join two pieces of ground without a crease where they meet.
export function joinLand(first:number,cape:number){
 if(cape<-2.6)return first
 const k=.35,h=Math.max(k-Math.abs(first-cape),0)/k
 return Math.min(Math.max(first,cape)+h*h*k*.25,Math.max(first,cape,0))
}
