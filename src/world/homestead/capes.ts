import {span} from '../land/scale.ts'
import {smooth} from '../smooth.ts'
import {wildShore,type Spot} from './wild-shore.ts'

// Four islands about the first one, one for each home, in metres round their
// own middle. The first shoreline keeps its own numbers in home.ts, because
// saved flowers and mushrooms count along it.
type Round=readonly [dx:number,dz:number,r:number]
type Cape={first:Spot,shift:Spot,r:(a:number)=>number,lobes:readonly Round[],bays:readonly Round[],wide:readonly Spot[]}
// `first` is where an island stood when its owner started to furnish it and
// `shift` how far out to sea it lies now; isle-frame.ts carries saves along.
// Shifts are whole beds (3 m). `wide` gives the corners of the doubled lawn.
const layout:readonly Cape[]=[
 // A crescent round a western cove, with a long sandy spit to the south.
 {first:[-145,100],shift:[-66,24],r:a=>30+1.6*Math.sin(2*a+.6)+1.1*Math.sin(5*a),
  lobes:[[-17,-20,10],[-29,-4,7],[-6,30,11.5],[-18,36.5,7.5],[-28,37,5],[24,14,9]],bays:[[-34,18,12],[4,-35,10]],
  wide:[[-18,-40],[4,-46],[22,-36],[36,-20],[33,2],[38,18],[28,36],[12,44],[2,60],[-22,62],[-50,64],[-70,54],[-66,44],[-44,42],[-40,26],[-44,10],[-58,2],[-70,-12],[-62,-30],[-42,-30],[-30,-34]]},
 // A long back of beach to the east and a deep creek that cuts in from the south.
 {first:[144,100],shift:[84,9],r:a=>29.5+1.4*Math.cos(3*a)+.9*Math.sin(7*a),
  lobes:[[23,-17,14],[33,-24,7],[20,24,14],[28,34,7.5],[39.5,7,3],[-16,24,9]],bays:[[37,5,10.5],[2,39.5,10.5],[4,-33,8]],
  wide:[[-30,-14],[-26,-37],[-8,-46],[14,-38],[32,-47],[52,-44],[65,-28],[66,-8],[56,8],[61,26],[58,46],[40,57],[23,50],[11,41],[9,31],[1,29],[-3,40],[-5,58],[-17,65],[-28,54],[-29,32],[-27,12]]},
 // A lopsided heart: two round shoulders and a crooked point to the south.
 {first:[-146,-96],shift:[-66,9],r:()=>25,
  lobes:[[-14,-11,20],[14,-11,20],[-7,12,18.5],[7,12,18.5],[0,24,13],[0,33,6]],bays:[[0,-37,12]],
  wide:[[-16,-36],[-6,-46],[10,-56],[28,-52],[37,-36],[34,-14],[30,4],[18,18],[12,36],[-2,46],[-14,62],[-24,54],[-34,40],[-52,30],[-56,10],[-70,-6],[-68,-28],[-54,-50],[-36,-56],[-24,-46]]},
 // Broken corners to the north and a wide bight in the south.
 {first:[171,-63],shift:[66,0],r:a=>29.5+2*Math.cos(5*a+.8)+1.2*Math.sin(9*a),
  lobes:[[-13,-26,8],[11,-29,9],[21,-30,7],[29.5,-26,5.5],[35.5,-18.5,4],[25,18,11],[8,31,8.5],[-17,16,6]],bays:[[31,-8,7.5],[-1,-38,8.5],[19,35,8]],
  wide:[[-31,-10],[-29,-34],[-16,-40],[-12,-56],[6,-60],[16,-46],[34,-44],[48,-54],[58,-46],[52,-28],[44,-14],[54,2],[57,22],[48,40],[40,55],[28,57],[26,42],[8,40],[-8,50],[-24,52],[-32,40],[-30,18]]}
]
const shores=layout.map((c,i)=>wildShore(c.wide,i+71))
export const capes=layout.map(({first:[x,z],shift:[a,b]})=>({x:x+a,z:z+b}))
export const capeCoasts=shores.map((s,i)=>s.line.map(([x,z]):Spot=>[x+capes[i]!.x,z+capes[i]!.z]))
export const capeShifts=layout.map(c=>c.shift)
const join=(a:number,b:number,k:number)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25}
function outline(c:Cape,u:number,v:number){
 if(Math.abs(u)>56||Math.abs(v)>56)return 30-Math.hypot(u,v)
 let d=c.r(Math.atan2(v,u))-Math.hypot(u,v)
 for(const [a,b,r] of c.lobes)d=join(d,r-Math.hypot(u-a,v-b),8)
 for(const [a,b,r] of c.bays)d=-join(-d,r-Math.hypot(u-a,v-b),6)
 return d
}
function shore(i:number,u:number,v:number){
 if(Math.abs(u)>100||Math.abs(v)>100)return 30-Math.hypot(u,v)
 return join(outline(layout[i]!,u,v),shores[i]!.gap(u,v),6)
}
// Compare both footprints in today's world frame. No saved coordinates move here.
export const legacyCapeGap=(x:number,z:number)=>Math.max(...capes.map((c,i)=>outline(layout[i]!,x-c.x,z-c.z)))
export function personalCapeContains(role:number,x:number,z:number,margin=0){
 const c=capes[role]
 return !!c&&Number.isFinite(x)&&Number.isFinite(z)&&shore(role,x-c.x,z-c.z)>2.4+Math.max(0,margin)
}
// Metres inside the shore of the nearest home island, negative at sea.
export function capeGap(x:number,z:number){
 if(Math.abs(x)<80)return -99
 let most=-Infinity
 for(let i=0;i<capes.length;i++)most=Math.max(most,shore(i,x-capes[i]!.x,z-capes[i]!.z))
 return most
}
// The home island round a saved point, by where that island stood at first.
export const firstCape=(x:number,z:number)=>Math.abs(x)<80?-1:layout.findIndex(({first:[a,b]},i)=>shore(i,x-a,z-b)>-3)
export const capeAt=(x:number,z:number)=>Math.abs(x)<80?-1:capes.findIndex((c,i)=>shore(i,x-c.x,z-c.z)>-3)
// The first island keeps the coast that the old straits cut out of it: along
// the first four shores, and the old far bank of the river.
export const strait=(x:number,z:number)=>{
 const beach=(d:number)=>.42*smooth(-9,-3,d)+.28*smooth(-3,3,d)+1.9*smooth(1,12,d)
 const gap=Math.abs(x)<52?-99:Math.max(...layout.map(c=>outline(c,x-c.first[0],z-c.first[1])))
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
 const gap=capeGap(x,z),first=land>-2.2?land-Math.min(1,(land+2.2)/2.2)*strait(x,z):land,cape=capeHeight(gap)
 if(cape<-2.6)return first
 const k=.35,h=Math.max(k-Math.abs(first-cape),0)/k
 return Math.min(Math.max(first,cape)+h*h*k*.25,Math.max(first,cape,0))
}
