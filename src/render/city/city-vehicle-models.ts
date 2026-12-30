import * as T from 'three'
import type {VehicleKind} from '../../world/city/city-traffic.ts'
import {Build,car,mouth,amber,chrome,cream,disc,glass,ink,puff,siren,trimBlack,white,type VehicleModel} from './city-vehicle-build.ts'
import {ambulance,cityBus,fire,scooter,tank} from './city-vehicle-working.ts'
export type {VehicleModel} from './city-vehicle-build.ts'

// 미래도시 cars: one plump body recipe, four characters.
const {PI,sin,cos}=Math

function compact(){
 const c=car({kind:'compact',belt:.86,roof:1.5,nose:.8,windscreen:[.98,.48],back:[-1.38,-1.05],wheel:.33,axle:1.02,top:cream})
 mouth(c.b,c.h,.6,.42)
 return c.done()
}
function suv(){
 const c=car({kind:'suv',belt:1.04,roof:1.78,nose:1.02,windscreen:[.98,.55],back:[-1.98,-1.85],wheel:.42,axle:1.36}),{b,h,W}=c
 mouth(b,h,.78,.78)
 for(const s of [-1,1]){b.strut(trimBlack,s*.62,[-1.7,1.93],[.35,1.93],.06);for(const z of [-1.5,.2])b.box(trimBlack,s*.62,1.87,z,.06,.1,.08);puff(b,trimBlack,s*(W/2-.02),.42,0,.12,.16,1.75)}
 // Spare wheel on the tailgate and luggage on the roof rack.
 disc(b,ink,0,1.0,-h-.12,.34,.2);disc(b,chrome,0,1.0,-h-.23,.17,.03)
 puff(b,0xe9a13b,-.2,2.04,-.9,.8,.24,.9);puff(b,0x4f8f7d,.33,2.02,-.3,.5,.2,.6)
 return c.done()
}
function sports(){
 const c=car({kind:'sports',belt:.84,roof:1.2,nose:.8,windscreen:[.62,.2],back:[-1.0,-.8],tail:.9,wheel:.34,axle:1.34,open:true}),{b,h,W}=c
 mouth(b,h,.52,.9)
 // Open cockpit: a dark tub, two seats, a raked screen, stripes and a wing.
 puff(b,ink,0,.8,-.2,1.36,.2,1.6)
 for(const s of [-1,1]){puff(b,0x7a4a35,s*.35,.9,-.3,.52,.12,.55);puff(b,0x8d573e,s*.35,1.12,-.66,.52,.5,.16,0,0,-.18);puff(b,white,s*.35,1.0,-1.12,.42,.2,.62,1)
  b.box(cream,s*.17,.865,1.3,.13,.02,1.0,0,0,.05)
  b.box(ink,s*.62,1.12,-h+.16,.09,.3,.1);puff(b,ink,s*(W/2-.03),.55,-.75,.1,.2,.4);disc(b,chrome,s*.42,.34,-h-.13,.085,.1)}
 b.box(glass,0,1.08,.48,1.42,.46,.04,0,5,-.7);b.strut(chrome,0,[.62,.89],[.62,.9],.04,1.5)
 puff(b,white,0,1.28,-h+.16,W-.08,.08,.36,1)
 return c.done()
}
function sedan(kind:'taxi'|'police'){
 const c=car({kind,belt:.88,roof:1.42,nose:.84,windscreen:[1.02,.52],back:[-1.36,-.88],tail:.92,wheel:.35,axle:1.3}),{b,h,W}=c
 mouth(b,h,.58,.6)
 if(kind==='taxi'){puff(b,cream,0,1.6,-.15,.7,.22,.26);puff(b,amber,0,1.6,-.15,.54,.12,.29,0,1);for(const s of [-1,1])for(let i=0;i<9;i++)b.box(i%2?ink:cream,s*(W/2+.012),.7,-.98+i*.24,.012,.12,.24)}
 else{
  siren(b,1.52,-.15,1.15)
  // Blue doors with a gold star, and a push bumper.
  for(const s of [-1,1]){puff(b,0x2f6fc4,s*(W/2-.02),.6,-.05,.08,.42,1.62);const star=new T.OctahedronGeometry(.19);star.scale(.3,1,1);star.translate(s*(W/2+.03),.62,.05);b.add(star,0xffd15c)
   b.box(trimBlack,s*.3,.56,h+.16,.09,.42,.08)}
  puff(b,0x2f6fc4,0,.86,1.5,1.2,.06,.86,0,0,.05)
 }
 return c.done()
}
// One wheel: tyre with a rounded shoulder, a dark aero rim with spokes, a hub cap.
export function wheelGeometry(){
 const b=new Build()
 const tyre=new T.LatheGeometry([[.64,-.5],[.92,-.5],[1,-.3],[1,.3],[.92,.5],[.64,.5]].map(([x,y])=>new T.Vector2(x!,y!)),12)
 tyre.rotateZ(PI/2);b.add(tyre,0x1e2124)
 const rim=new T.CylinderGeometry(.66,.66,.86,12);rim.rotateZ(PI/2);b.add(rim,0x5e666d)
 // Five spokes on each face, so a wheel reads the same from either side.
 for(const x of [-.44,.44])for(let i=0;i<5;i++){const a=i/5*PI*2;b.box(0xb7bec3,x,sin(a)*.34,cos(a)*.34,.05,.14,.62,0,0,a)}
 b.box(0xd4dadd,0,0,0,.92,.16,.16)
 return b.geometry()
}


const builders:Record<VehicleKind,()=>VehicleModel>={compact,suv,sports,taxi:()=>sedan('taxi'),police:()=>sedan('police'),ambulance,fire,courier:()=>scooter(true),moto:()=>scooter(false),tank,bus:cityBus}
export const vehicleModel=(kind:VehicleKind)=>builders[kind]()
