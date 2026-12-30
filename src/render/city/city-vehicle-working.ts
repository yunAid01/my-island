import * as T from 'three'
import {vehicleSize} from '../../world/city/city-traffic.ts'
import {Build,car,mouth,busGlass,chrome,cream,cross,disc,extrude,glass,ink,lampRed,lampWarm,puff,siren,soft,trimBlack,wheelArchLiners,white} from './city-vehicle-build.ts'

// The vehicles with a job: ambulance, fire engine, delivery scooter, toy tank, bus.
const {PI}=Math

export function ambulance(){
 const c=car({kind:'ambulance',belt:1.05,roof:1.86,nose:.98,windscreen:[1.86,1.28],back:[.2,.24],wheel:.4,axle:1.5}),{b,h,W}=c
 mouth(b,h,.72,.7)
 // The care box, a coral ribbon round it, green crosses on every side.
 puff(b,cream,0,1.42,-.98,W,1.72,2.72)
 for(const s of [-1,1]){b.box(0xff7a6b,s*(W/2+.004),.98,-.98,.02,.2,2.62);cross(b,0x2fa37a,s*(W/2+.02),1.62,-1.0,.62);puff(b,glass,s*(W/2-.02),1.68,-.1,.07,.42,.5)}
 b.box(0xff7a6b,0,.98,-h-.075,W-.2,.2,.02);for(const s of [-1,1]){puff(b,glass,s*.42,1.7,-h-.06,.56,.46,.06);b.box(chrome,s*.09,1.25,-h-.1,.04,.3,.04)}
 cross(b,0x2fa37a,0,2.3,-1.0,.8,true)
 siren(b,1.98,.74,1.3)
 return {...c.done(),height:2.3}
}
export function fire(){
 const b=new Build(),[L,W]=vehicleSize.fire,h=L/2-.1,axles=[-1.75,1.95],wheel=.5,r=.64,cy=.52,low=.42
 b.add(extrude(soft([[-h,low],[h,low],[h,1.25],[-h,1.25]],.12,axles.map(at=>({at,r,cy})),low),W,.16),white,1)
 // Crew cab with a big friendly windscreen.
 b.add(extrude(soft([[1.05,1.1],[h,1.1],[h-.12,2.2],[1.05,2.2]],.3),W-.06,.16),white,1)
 b.box(glass,0,1.72,h+.03,W-.5,.62,.06,0,5,-.1)
 for(const s of [-1,1]){
  puff(b,glass,s*(W/2-.04),1.72,2.35,.08,.6,.72,0,5);puff(b,glass,s*(W/2-.04),1.72,1.45,.08,.6,.62,0,5)
  disc(b,chrome,s*.8,.92,h+.09,.2,.1);disc(b,lampWarm,s*.8,.92,h+.15,.16,.03,1)
  puff(b,lampRed,s*.86,1.0,-h-.09,.26,.32,.08,0,2)
  puff(b,cream,s*(W/2+.1),1.55,h-.2,.22,.3,.14)
  // Roller lockers and a gold band.
  for(let i=0;i<3;i++){puff(b,chrome,s*(W/2-.03),1.42,.45-i*1.1,.1,.9,.94);for(let j=0;j<4;j++)b.box(0x9aa6ac,s*(W/2+.025),1.14+j*.18,.45-i*1.1,.012,.025,.84)}
  b.box(0xffd15c,s*(W/2+.004),.8,0,.02,.13,L-.5)
 }
 puff(b,white,0,1.42,-1.0,W-.14,1.1,3.9,1)
 puff(b,chrome,0,.6,h+.1,W-.2,.28,.22);mouth(b,h+.05,.92,.9)
 b.box(cream,0,1.98,-1.0,W-.3,.04,3.7)
 // The ladder on its turntable, reaching forward over the cab.
 b.add(new T.CylinderGeometry(.46,.5,.26,16),trimBlack,0,0,new T.Matrix4().makeTranslation(0,2.1,-2.2))
 for(const s of [-1,1])b.strut(cream,s*.32,[-2.6,2.34],[2.3,2.62],.1,.08)
 for(let i=0;i<11;i++)b.box(0xffd15c,0,2.36+i*.0245,-2.35+i*.43,.62,.05,.05)
 puff(b,0xffd15c,0,2.66,2.32,.86,.3,.4)
 siren(b,2.26,1.5,1.5)
 wheelArchLiners(b,axles,r-.02,cy,W)
 return {geometry:b.geometry(),axles,track:W/2-.2,wheel,height:2.7}
}
// The scooter: a round-nosed step-through with a yellow chicken box behind the
// seat. The courier in traffic brings a rider along; the player is their own.
export function scooter(rider:boolean){
 const b=new Build(),red=0xe8453c
 puff(b,white,0,.62,-.34,.4,.36,.86,1);puff(b,white,0,.4,.12,.36,.12,.6,1);puff(b,white,0,.74,.5,.42,.72,.16,1,0,-.22)
 puff(b,trimBlack,0,.85,-.3,.34,.12,.62)
 for(const s of [-1,1]){b.strut(chrome,s*.1,[.72,.3],[.48,1.1],.05);puff(b,trimBlack,s*.28,1.12,.4,.24,.07,.08);b.strut(trimBlack,s*.3,[.42,1.14],[.4,1.36],.02);puff(b,chrome,s*.34,1.4,.4,.15,.11,.03)}
 puff(b,white,0,.6,.76,.2,.08,.44,1);puff(b,white,0,1.02,.48,.3,.26,.2,1);disc(b,lampWarm,0,1.0,.6,.1,.04,1)
 puff(b,lampRed,0,.72,-.8,.24,.1,.06,0,2)
 // Delivery box with a drumstick on both sides.
 puff(b,0xffd23f,0,1.2,-.72,.6,.56,.56);b.box(red,0,1.36,-.72,.61,.06,.57)
 for(const s of [-1,1]){const g=new T.SphereGeometry(.12,8,6);g.scale(.35,1,.85);g.translate(s*.305,1.2,-.74);b.add(g,0xb8642c);b.box(cream,s*.305,1.1,-.61,.04,.05,.16,0,0,.6)}
 if(rider){
  const jacket=0x3f7fb5
  puff(b,jacket,0,1.2,-.22,.46,.56,.32,0,0,.12)
  for(const s of [-1,1]){b.strut(0x39434f,s*.16,[-.2,.93],[.14,.86],.17);b.strut(0x39434f,s*.16,[.14,.88],[.12,.48],.15);puff(b,cream,s*.16,.5,.18,.15,.1,.28);b.strut(jacket,s*.27,[-.14,1.38],[.36,1.15],.13);b.box(ink,s*.08,1.68,.115,.05,.07,.02)}
  const face=new T.SphereGeometry(.24,12,9);face.translate(0,1.7,-.12);b.add(face,0xf0c09a)
  const helmet=new T.SphereGeometry(.3,14,9,0,PI*2,0,PI*.62);helmet.translate(0,1.72,-.15);b.add(helmet,red)
  puff(b,cream,0,1.82,.1,.42,.07,.14)
 }
 return {geometry:b.geometry(),axles:[-.66,.74],track:0,wheel:.28,height:rider?2:1.45}
}
// The soft toy tank keeps its padded bumper: it only pushes cardboard boxes.
export function tank(){
 const b=new Build(),c=0x87b481
 puff(b,cream,0,.34,0,1.2,.3,2.5);puff(b,c,0,.6,.83,1.3,.5,1);puff(b,c,0,.6,-.84,1.3,.5,.95)
 for(const s of [-1,1]){
  puff(b,c,s*.55,.66,0,.24,.5,1.4);puff(b,cream,s*.6,.84,0,.16,.12,1.2)
  puff(b,ink,s*.64,.34,0,.3,.54,2.5);for(let i=0;i<8;i++)b.box(0x60766c,s*.64,.6,-.98+i*.28,.3,.05,.11)
  disc(b,lampWarm,s*.42,.68,1.34,.12,.05,1);puff(b,lampRed,s*.42,.66,-1.33,.24,.14,.05,0,2)
 }
 puff(b,0x986d57,0,.52,-.17,.9,.2,.55);puff(b,0xb68d6d,0,.82,-.52,.9,.45,.15)
 puff(b,0xbccca1,0,.42,1.28,1.5,.36,.24);puff(b,cream,0,.6,1.33,1.2,.12,.1)
 return {geometry:b.geometry(),axles:[],track:0,wheel:.3,height:1.1}
}

export function cityBus(){
 const b=new Build(),W=2.49,rear=-2.9,front=2.95,r=.6,cy=.5
 b.add(extrude(soft([[-5.44,.34],[5.44,.34],[5.48,.6],[5.48,1.12],[-5.47,1.14],[-5.48,.6]],.1,[{at:rear,r,cy},{at:front,r,cy}],.34),W,.1),0xffffff,1)
 b.add(extrude(soft([[-5.43,1.12],[5.47,1.12],[5.45,2.68],[5.36,2.76],[-5.42,2.76]],.1),W-.06,.08),busGlass)
 // White roof with battery and cooling pods, a white skirt line.
 b.box(0xf1f3f2,0,2.92,0,W-.04,.32,10.8)
 b.box(0xe1e5e6,0,3.18,-1.2,1.9,.24,4.2);b.box(0xd5dadc,0,3.16,3.4,1.6,.2,1.6)
 b.box(0xf1f3f2,0,.42,0,W+.01,.14,10.6)
 // Side window posts; doors on the kerb side (the bus's right, -x).
 for(const s of [-1,1])for(let z=-5;z<=4.4;z+=1.36)b.box(0xffffff,s*(W/2-.02),1.94,z,.04,1.62,.1,1)
 for(const z of [4.55,.15]){
  b.box(0x1e2830,-(W/2+.005),1.45,z,.02,2.3,1.18)
  b.box(0x9aa7ad,-(W/2+.01),1.45,z,.015,2.3,.04)
  b.box(0xffc33a,-(W/2+.012),2.72,z,.01,.06,1.1,0,1)
 }
 // Front: big screen, destination display, lamps; rear: lamp columns.
 b.box(0x1c1f22,0,2.6,5.47,1.9,.26,.03);b.box(0xffb23a,0,2.6,5.49,1.6,.14,.01,0,1)
 for(const s of [-1,1]){
  b.box(ink,s*.95,.78,5.49,.36,.16,.04);b.box(lampWarm,s*.95,.78,5.51,.3,.09,.01,0,1)
  b.box(ink,s*1.08,1.3,-5.49,.14,.9,.04);b.box(lampRed,s*1.08,1.3,-5.51,.09,.84,.01,0,2)
  b.box(trimBlack,s*(W/2+.18),2.25,5.25,.06,.5,.16)
 }
 // Rear wall over the battery bay, a small window above it.
 b.box(0xffffff,0,1.62,-5.47,W-.02,1.02,.05,1)
 b.box(0x1c1f22,0,2.45,-5.5,1.6,.22,.03);b.box(0xffb23a,0,2.45,-5.52,.6,.12,.01,0,1)
 for(let i=0;i<7;i++)b.box(0x1e4a99,-.75+i*.25,1.5,-5.5,.12,.5,.01)
 b.box(trimBlack,0,.5,5.5,2.3,.24,.06);b.box(trimBlack,0,.5,-5.5,2.3,.24,.06)
 wheelArchLiners(b,[rear,front],r-.03,cy,W)
 return {geometry:b.geometry(),axles:[rear,front],track:W/2-.3,wheel:.5,height:3.3}
}
