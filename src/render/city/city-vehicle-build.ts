import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {vehicleSize,type VehicleKind} from '../../world/city/city-traffic.ts'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// 미래도시 vehicles: plump toy-like shapes with round eyes for lamps. Every body
// is one side profile with softened corners, extruded across the width with a fat
// rounded edge, and a glasshouse on top; each model then adds what tells it apart.
// `glow` marks what lights up: 1 lamps, 2 tail lamps, 3 and 4 the two halves of a
// siren bar, 5 glass that turns see-through for the player's own car.
// Local frame: +z forward, +x the driver's left, ground at y=0.
const {PI,cos}=Math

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
export type Pt=[number,number]
export type Arch={at:number,r:number,cy:number}
export function soft(points:Pt[],round:number,arches:Arch[]=[],bottom=0){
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
export function extrude(shape:T.Shape,width:number,round:number){
 const g=new T.ExtrudeGeometry(shape,{depth:width-round*2,bevelEnabled:true,bevelThickness:round,bevelSize:round*.6,bevelSegments:3,curveSegments:4})
 g.rotateY(-PI/2);g.translate((width-round*2)/2,0,0)
 return g
}
export const ink=0x1d2227,glass=0x9fd0de,busGlass=0x6b93a6,chrome=0xd6dde0,trimBlack=0x33393f,lampWarm=0xfff4dc,lampRed=0xe0342e,amber=0xffb12e,cream=0xfff3dc,white=0xffffff
const pill=new RoundedBoxGeometry(1,1,1,2,.22)
export const puff=(b:Build,c:number,x:number,y:number,z:number,w:number,h:number,d:number,paint=0,glow=0,rx=0,rz=0)=>
 b.add(pill,c,paint,glow,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(w,h,d)))
export const disc=(b:Build,c:number,x:number,y:number,z:number,r:number,d:number,glow=0)=>{const g=new T.CylinderGeometry(r,r,d,14);g.rotateX(PI/2);g.translate(x,y,z);b.add(g,c,0,glow)}

export function wheelArchLiners(b:Build,axles:number[],r:number,cy:number,width:number){
 const g=new T.CylinderGeometry(r,r,width-.3,14,1,false,0,PI);g.rotateZ(PI/2)
 for(const z of axles)b.add(g,0x15181b,0,0,new T.Matrix4().makeTranslation(0,cy,z))
}
// A siren bar: red on the driver's left, blue on the right, a white cap between.
export function siren(b:Build,y:number,z:number,w=1){
 puff(b,trimBlack,0,y,z,w+.1,.07,.3)
 for(const s of [-1,1])puff(b,s>0?0xff4a44:0x3f8cff,s*w*.3,y+.11,z,w*.38,.17,.26,0,s>0?3:4)
 puff(b,cream,0,y+.1,z,w*.2,.13,.24)
}
// A cross standing out from a side panel or a roof.
export function cross(b:Build,c:number,x:number,y:number,z:number,s:number,flat=false){for(const [w,h] of [[s,s*.32],[s*.32,s]] as const)if(flat)b.box(c,x,y,z,w,.03,h);else b.box(c,x,y,z,.03,h,w)}

type Shape={kind:VehicleKind,belt:number,roof:number,nose:number,windscreen:[number,number],back:[number,number],tail?:number,wheel:number,axle:number,open?:boolean,top?:number}
export type VehicleModel={geometry:T.BufferGeometry,axles:number[],track:number,wheel:number,height:number}
// One soft body: `windscreen` and `back` run from the belt line to the roof line.
export function car(o:Shape){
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
export const mouth=(b:Build,h:number,y:number,w:number)=>{puff(b,ink,0,y,h+.03,w,.16,.08);b.box(chrome,0,y,h+.075,w-.1,.03,.02)}

