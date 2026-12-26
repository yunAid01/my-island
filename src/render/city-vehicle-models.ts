import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {vehicleSize,type VehicleKind} from '../world/city-traffic.ts'

// 미래도시 vehicles: plump toy-like shapes with round eyes for lamps. Every body
// is one side profile with softened corners, extruded across the width with a fat
// rounded edge, and a glasshouse on top; each model then adds what tells it apart.
// `glow` marks what lights up: 1 lamps, 2 tail lamps, 3 and 4 the two halves of a
// siren bar, 5 glass that turns see-through for the player's own car.
// Local frame: +z forward, +x the driver's left, ground at y=0.
const {PI,sin,cos}=Math

type Part={g:T.BufferGeometry,color:number,paint:number,glow:number}
export class Build{
 parts:Part[]=[]
 add(g:T.BufferGeometry,color:number,paint=0,glow=0,m?:T.Matrix4){
  const p=(g.index?g.toNonIndexed():g.clone());if(m)p.applyMatrix4(m)
  p.deleteAttribute('uv');if(!p.getAttribute('normal'))p.computeVertexNormals()
  this.parts.push({g:p,color,paint,glow});return this
 }
 box(color:number,x:number,y:number,z:number,w:number,h:number,d:number,paint=0,glow=0,rx=0,ry=0,rz=0){
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d))
  return this.add(new T.BoxGeometry(1,1,1),color,paint,glow,m)
 }
 // A bar between two side-view points (z,y) at lateral offset x.
 strut(color:number,x:number,a:[number,number],b:[number,number],t:number,w=t,paint=0){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1])
  return this.box(color,x,(a[1]+b[1])/2,(a[0]+b[0])/2,w,t,len,paint,0,-Math.atan2(b[1]-a[1],b[0]-a[0]))
 }
 geometry(){
  const tint=new T.Color()
  for(const p of this.parts){
   const n=p.g.getAttribute('position').count,c=new Float32Array(n*3),paint=new Float32Array(n),glow=new Float32Array(n)
   tint.setHex(p.color)
   for(let i=0;i<n;i++){c[i*3]=tint.r;c[i*3+1]=tint.g;c[i*3+2]=tint.b;paint[i]=p.paint;glow[i]=p.glow}
   p.g.setAttribute('color',new T.BufferAttribute(c,3));p.g.setAttribute('paint',new T.BufferAttribute(paint,1));p.g.setAttribute('glow',new T.BufferAttribute(glow,1))
  }
  const g=mergeGeometries(this.parts.map(p=>p.g),false)!;this.parts=[];return g
 }
}

// The same profile with every upper corner eased into a curve.
type Pt=[number,number]
type Arch={at:number,r:number,cy:number}
function soft(points:Pt[],round:number,arches:Arch[]=[],bottom=0){
 const s=new T.Shape(),n=points.length,near=(a:Pt,b:Pt,r:number):Pt=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.min(.48,r/l);return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
 s.moveTo(points[0]![0],points[0]![1])
 for(const a of arches){
  const off=Math.asin((bottom-a.cy)/a.r)
  s.lineTo(a.at-a.r*cos(off),bottom);s.absarc(a.at,a.cy,a.r,PI-off,off,true)
 }
 for(let i=1;i<n;i++){
  const p=points[i]!,a=near(p,points[i-1]!,round),b=near(p,points[(i+1)%n]!,round)
  if(i===1)s.lineTo(p[0],p[1])
  else{s.lineTo(a[0],a[1]);s.quadraticCurveTo(p[0],p[1],b[0],b[1])}
 }
 return s
}
function extrude(shape:T.Shape,width:number,round:number){
 const g=new T.ExtrudeGeometry(shape,{depth:width-round*2,bevelEnabled:true,bevelThickness:round,bevelSize:round*.6,bevelSegments:3,curveSegments:4})
 g.rotateY(-PI/2);g.translate((width-round*2)/2,0,0)
 return g
}
const ink=0x1d2227,glass=0x9fd0de,busGlass=0x6b93a6,chrome=0xd6dde0,trimBlack=0x33393f,lampWarm=0xfff4dc,lampRed=0xe0342e,amber=0xffb12e,cream=0xfff3dc,white=0xffffff
const pill=new RoundedBoxGeometry(1,1,1,2,.22)
const puff=(b:Build,c:number,x:number,y:number,z:number,w:number,h:number,d:number,paint=0,glow=0,rx=0,rz=0)=>
 b.add(pill,c,paint,glow,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(w,h,d)))
const disc=(b:Build,c:number,x:number,y:number,z:number,r:number,d:number,glow=0)=>{const g=new T.CylinderGeometry(r,r,d,14);g.rotateX(PI/2);g.translate(x,y,z);b.add(g,c,0,glow)}

function wheelArchLiners(b:Build,axles:number[],r:number,cy:number,width:number){
 const g=new T.CylinderGeometry(r,r,width-.3,14,1,false,0,PI);g.rotateZ(PI/2)
 for(const z of axles)b.add(g,0x15181b,0,0,new T.Matrix4().makeTranslation(0,cy,z))
}
// A siren bar: red on the driver's left, blue on the right, a white cap between.
function siren(b:Build,y:number,z:number,w=1){
 puff(b,trimBlack,0,y,z,w+.1,.07,.3)
 for(const s of [-1,1])puff(b,s>0?0xff4a44:0x3f8cff,s*w*.3,y+.11,z,w*.38,.17,.26,0,s>0?3:4)
 puff(b,cream,0,y+.1,z,w*.2,.13,.24)
}
// A cross standing out from a side panel or a roof.
function cross(b:Build,c:number,x:number,y:number,z:number,s:number,flat=false){for(const [w,h] of [[s,s*.32],[s*.32,s]] as const)if(flat)b.box(c,x,y,z,w,.03,h);else b.box(c,x,y,z,.03,h,w)}

type Shape={kind:VehicleKind,belt:number,roof:number,nose:number,windscreen:[number,number],back:[number,number],tail?:number,wheel:number,axle:number,open?:boolean,top?:number}
// One soft body: `windscreen` and `back` run from the belt line to the roof line.
function car(o:Shape){
 const b=new Build(),[L,W]=vehicleSize[o.kind],h=L/2-.09,{belt,roof,nose,wheel}=o,cy=wheel+.02,r=wheel+(o.open?.1:.13),low=.34,tail=o.tail??belt,axles=[-o.axle,o.axle]
 b.add(extrude(soft([[-h,low],[h,low],[h+.01,nose*.72],[h-.12,nose],[o.windscreen[0]+.1,belt],[o.back[0]-.05,tail],[-h+.02,tail-.05]],.3,axles.map(at=>({at,r,cy})),low),W,.17),white,1)
 const gw=W-.24
 if(!o.open){
  b.add(extrude(soft([[o.back[0],belt-.08],[o.windscreen[0],belt-.08],[o.windscreen[1],roof],[o.back[1],roof]],.24),gw,.13),glass,0,5)
  const mid=(o.windscreen[1]+o.back[1])/2,len=o.windscreen[1]-o.back[1]
  puff(b,o.top??white,0,roof+.02,mid,gw-.1,.13,len+.16,o.top?0:1)
  for(const s of [-1,1]){
   const x=s*(gw/2-.015)
   b.strut(o.top??white,x,[o.windscreen[0]-.02,belt],[o.windscreen[1],roof],.1,.07,o.top?0:1)
   b.strut(o.top??white,x,[o.back[0]+.02,belt],[o.back[1],roof],.14,.07,o.top?0:1)
   b.box(o.top??white,x,(belt+roof)/2,mid-.1,.06,roof-belt,.12,o.top?0:1)
  }
 }
 for(const s of [-1,1]){
  // Big round eyes, a rosy tail lamp, ear mirrors, a handle and a door seam.
  disc(b,chrome,s*(W/2-.33),nose-.17,h+.05,.17,.09);disc(b,lampWarm,s*(W/2-.33),nose-.17,h+.1,.135,.03,1)
  puff(b,lampRed,s*(W/2-.27),tail-.2,-h-.06,.3,.17,.08,0,2)
  puff(b,white,s*(W/2+.06),belt+.1,o.windscreen[0]-.2,.2,.17,.15,1)
  b.box(chrome,s*(W/2+.005),belt-.12,o.windscreen[0]-.95,.03,.045,.2)
  b.box(0xb4b4b4,s*(W/2+.002),(belt+low)/2+.04,o.windscreen[0]-.35,.012,belt-low-.16,.02,1)
  puff(b,trimBlack,s*(W/2-.05),low+.03,0,.12,.12,o.axle*2-r*2-.05)
 }
 for(const s of [-1,1]){puff(b,trimBlack,0,.36,s*(h+.05),W-.3,.2,.16);b.box(cream,0,.4,s*(h+.14),.42,.12,.02)}
 wheelArchLiners(b,axles,r-.08,cy,W)
 return {b,L,W,h,gw,done:()=>({geometry:b.geometry(),axles,track:W/2-.15,wheel,height:roof})}
}
const mouth=(b:Build,h:number,y:number,w:number)=>{puff(b,ink,0,y,h+.03,w,.16,.08);b.box(chrome,0,y,h+.075,w-.1,.03,.02)}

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
function ambulance(){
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
function fire(){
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
function scooter(rider:boolean){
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
function tank(){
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

function cityBus(){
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


export type VehicleModel={geometry:T.BufferGeometry,axles:number[],track:number,wheel:number,height:number}
const builders:Record<VehicleKind,()=>VehicleModel>={compact,suv,sports,taxi:()=>sedan('taxi'),police:()=>sedan('police'),ambulance,fire,courier:()=>scooter(true),moto:()=>scooter(false),tank,bus:cityBus}
export const vehicleModel=(kind:VehicleKind)=>builders[kind]()
