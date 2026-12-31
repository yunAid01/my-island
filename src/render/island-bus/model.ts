import * as T from 'three'
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Joiner} from '../parts/house-kit.ts'
import {disc,hoop,panes,railJoiner,turned} from '../island-rail/parts.ts'
import {busFloor,driverSeat,guestSeats} from '../../world/island-bus/seats.ts'
import {signFace} from './sign.ts'
import {busDoors,doorLeaf} from './doors.ts'
import {door} from '../../world/island-bus/boarding.ts'

const yolk=0xffc83d,butter=0xffd968,milk=0xfff6e0,cocoa=0x6b4a3a,coal=0x42403f,chrome=0xd9dcd8,seat=0x4f9c93,blush=0xf59a7e
const half=.9,long=1.8,sill=1.2,eaves=2.5,wheelAt=[-1.06,1.1] as const,wheel=.31
// A rounded rectangle on the ground plan, its long side running front to back.
function plan(w:number,l:number,r:number,target:T.Shape|T.Path=new T.Shape()){
 target.moveTo(-w+r,-l);target.lineTo(w-r,-l);target.absarc(w-r,-l+r,r,-Math.PI/2,0,false);target.lineTo(w,l-r);target.absarc(w-r,l-r,r,0,Math.PI/2,false)
 target.lineTo(-w+r,l);target.absarc(-w+r,l-r,r,Math.PI/2,Math.PI,false);target.lineTo(-w,-l+r);target.absarc(-w+r,-l+r,r,Math.PI,Math.PI*1.5,false)
 return target
}
// Something poured into that plan between two heights, hollow if `wall` is given.
export function shell(k:Joiner,c:number,w:number,l:number,r:number,from:number,to:number,soft:number,wall?:number){
 const s=plan(w-soft,l-soft,r-soft) as T.Shape
 if(wall)s.holes.push(plan(w-wall+soft,l-wall+soft,Math.max(.05,r-wall+soft),new T.Path()) as T.Path)
 const raw=new T.ExtrudeGeometry(s,{depth:to-from-soft*2,bevelEnabled:soft>0,bevelSize:soft,bevelThickness:soft,bevelSegments:soft>.06?5:2,curveSegments:9})
 raw.rotateX(-Math.PI/2);const g=toCreasedNormals(raw,.7);k.put(g,c,0,from+soft,0,undefined,0);raw.dispose();g.dispose()
}
// The same ring in two halves, open at the door on either side.
function halves(k:Joiner,c:number,w:number,l:number,r:number,from:number,to:number,soft:number,wall:number){
 for(const e of [1,-1]){
  const z=door.z*e+door.half+.02+soft,W=w-soft,L=l-soft,R=r-soft,q=w-wall+soft,m=l-wall+soft,o=Math.max(.05,r-wall+soft),s=new T.Shape()
  s.moveTo(W,z);s.lineTo(W,L-R);s.absarc(W-R,L-R,R,0,Math.PI/2,false);s.lineTo(-W+R,L);s.absarc(-W+R,L-R,R,Math.PI/2,Math.PI,false);s.lineTo(-W,z)
  s.lineTo(-q,z);s.lineTo(-q,m-o);s.absarc(-q+o,m-o,o,Math.PI,Math.PI/2,true);s.lineTo(q-o,m);s.absarc(q-o,m-o,o,Math.PI/2,0,true);s.lineTo(q,z);s.closePath()
  const raw=new T.ExtrudeGeometry(s,{depth:to-from-soft*2,bevelEnabled:true,bevelSize:soft,bevelThickness:soft,bevelSegments:2,curveSegments:9})
  raw.rotateX(-Math.PI/2);if(e>0)raw.rotateY(Math.PI)
  const g=toCreasedNormals(raw,.7);k.put(g,c,0,from+soft,0,undefined,0);raw.dispose();g.dispose()
 }
}
function sides(k:Joiner){
 for(const s of [-1,1]){
  // Window posts, the rail under the eaves, and the trim along the waist.
  for(const z of [-.7,-.11,.71])k.box(yolk,s*(half-.05),(sill+eaves)/2,z,.09,eaves-sill+.06,.12,undefined,0)
  k.box(milk,s*(half+.005),.98,-.69,.03,.1,1.22,undefined,0);k.box(milk,s*(half+.005),.98,.99,.03,.1,.62,undefined,0)
  k.box(cocoa,s*(half+.01),.4,0,.04,.09,1.36,undefined,0)
  // Wheel arches stand proud of the side.
  for(const z of wheelAt){
   const arch=new T.TorusGeometry(wheel+.07,.05,8,18,Math.PI);k.put(arch,butter,s*(half-.005),wheel,z,{ry:Math.PI/2},0);arch.dispose()
   k.within(s*(half-.035),wheel,z,{ry:Math.PI/2},()=>disc(k,coal,0,0,0,wheel+.05,.09))
  }
  // Mirrors like two little ears.
  k.tube(cocoa,.022,[[s*(half-.12),2.05,long-.22],[s*(half+.1),2.12,long-.04],[s*(half+.16),1.98,long+.02]],6)
  k.ball(yolk,s*(half+.17),1.86,long+.02,.085,.15,.06);k.ball(chrome,s*(half+.17),1.86,long-.03,.06,.115,.035)
 }
 // Below the door on either side: the edge of the floor and a step.
 for(const s of [-1,1]){k.box(yolk,s*(half-.07),.375,door.z,.14,.15,door.half*2+.1,undefined,0);k.box(cocoa,s*(half+.07),.275,door.z,.17,.05,.72,undefined,0)}
}
function front(k:Joiner,lamps:ReturnType<typeof panes>){
 const z=long
 for(const s of [-1,1]){
  // Round eyes with a rosy cheek below each.
  disc(k,milk,s*.47,.93,z,.2,.09);hoop(k,cocoa,s*.47,.93,z+.045,.195,.022)
  lamps.add(new T.CircleGeometry(.155,24),s*.47,.93,z+.052)
  disc(k,blush,s*.62,.66,z-.015,.085,.05)
  disc(k,0xe45b45,s*.58,.86,-z,.1,.05);disc(k,0xf6a83c,s*.58,.64,-z,.07,.05)
 }
 // A smile for a grille, and a soft bumper at either end.
 hoop(k,cocoa,0,.86,z+.012,.17,.024,{rz:Math.PI*1.16},Math.PI*.68)
 for(const e of [-1,1]){k.box(milk,0,.42,e*(z+.03),1.36,.17,.13,undefined,0);for(const s of [-1,1])k.ball(milk,s*.68,.42,e*(z+.01),.09,.085,.075)}
 k.box(chrome,0,.44,-z-.1,.42,.12,.02,undefined,0)
 // Wipers rest on the sill.
 for(const s of [-.32,.14])k.tube(coal,.014,[[s,sill+.03,z-.03],[s+.32,sill+.12,z-.05]],4)
}
function inside(k:Joiner){
 shell(k,0xc99b6d,half-.05,long-.05,.4,busFloor-.1,busFloor,0)
 const bench=(x:number,z:number)=>{
  k.box(seat,x,.66,z,.6,.15,.5,undefined,0);k.box(0x3d7f78,x,.54,z,.5,.16,.42,undefined,0)
  k.box(seat,x,.95,z-.27,.6,.5,.11,{rx:-.1},0);k.box(milk,x,1.13,z-.29,.5,.1,.115,{rx:-.1},0)
 }
 for(const q of [driverSeat,...guestSeats])bench(q.x,q.z-.02)
 // Dashboard and wheel in front of the driver.
 k.box(cocoa,0,1.02,long-.27,1.36,.24,.26,undefined,0);for(const x of [.5,.22])disc(k,milk,x,1.06,long-.415,.06,.03)
 k.pole(coal,driverSeat.x,1.04,long-.46,.025,.26,{rx:-.9});hoop(k,coal,driverSeat.x,1.12,long-.55,.17,.026,{rx:.62})
}
function roof(k:Joiner){
 // Corner posts are pieces of the rounded shell itself, so nothing floats.
 for(const s of [-1,1])for(const e of [-1,1]){
  const a=new T.CylinderGeometry(.42,.42,eaves-sill+.08,8,1,true,s>0?(e>0?.12:Math.PI/2+.12):(e>0?-Math.PI/2+.12:Math.PI+.12),Math.PI/2-.24)
  k.put(a,yolk,s*(half-.42),(sill+eaves)/2,e*(long-.42),undefined,0)
  const b=new T.CylinderGeometry(.35,.35,eaves-sill+.08,8,1,true,s>0?(e>0?.12:Math.PI/2+.12):(e>0?-Math.PI/2+.12:Math.PI+.12),Math.PI/2-.24);b.scale(-1,1,1);b.rotateY(0)
  k.put(b,butter,s*(half-.42),(sill+eaves)/2,e*(long-.42),undefined,0);a.dispose();b.dispose()
 }
 shell(k,yolk,half,long,.42,eaves-.04,eaves+.1,.03)
 shell(k,milk,half+.04,long+.04,.46,eaves+.07,eaves+.33,.12)
 // A luggage rail with one suitcase and a rolled blanket.
 for(const s of [-1,1]){k.pole(chrome,s*.45,eaves+.44,-.55,.018,1.5,{rx:Math.PI/2});for(const z of [-1.2,-.55,.1])k.pole(chrome,s*.45,eaves+.38,z,.016,.14)}
 k.box(0xb5673f,.1,eaves+.47,-.85,.62,.28,.42,undefined,.02);for(const x of [-.08,.28])k.box(milk,x,eaves+.47,-.85,.05,.292,.432,undefined,0)
 k.pole(0x7fb7a4,0,eaves+.44,-.25,.13,.78,{rz:Math.PI/2});for(const x of [-.22,.22])k.pole(cocoa,x,eaves+.44,-.25,.137,.05,{rz:Math.PI/2})
}
type Parts={hull:T.BufferGeometry,paint:T.Material,lamp:T.Mesh,axle:T.BufferGeometry,leaf:T.BufferGeometry}
let parts:Parts|undefined
function build():Parts{
 const k=railJoiner(611),lamps=panes(),lit=new T.Group()
 halves(k,yolk,half,long,.42,.3,sill,.05,.14);halves(k,butter,half+.02,long+.02,.44,sill-.05,sill+.03,.03,.13)
 sides(k);front(k,lamps);inside(k);roof(k)
 const hull=k.bake('island-bus-hull');lamps.light(lit,0xfff0b8,.3,1.2)
 for(const s of [-1,1]){
  turned(k,coal,s*(half-.03),0,0,[[0,-.1],[.24,-.1],[wheel,-.065],[wheel,.065],[.24,.1],[0,.1]],30,{rz:Math.PI/2})
  k.within(s*(half+.07),0,0,{ry:s*Math.PI/2},()=>{disc(k,milk,0,0,0,.17,.03);disc(k,yolk,0,0,.018,.075,.03);for(let i=0;i<5;i++){const a=i*Math.PI*.4;disc(k,cocoa,.12*Math.cos(a),.12*Math.sin(a),.016,.018,.02)}})
 }
 k.pole(coal,0,0,0,.05,half*2-.3,{rz:Math.PI/2})
 return {hull:hull.geometry,paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.5}),lamp:lit.children[0] as T.Mesh,axle:k.bake('axle').geometry,leaf:doorLeaf(butter,milk,chrome)}
}
// One minibus. All of them share their geometry; `roll` turns the wheels by the
// metres driven and lets the body nod as it pulls away or brakes.
const painted=new WeakMap<T.BufferGeometry,Map<number,T.BufferGeometry>>()
// The same hull in the colours of a line: only what is yellow changes.
function hullIn(g:T.BufferGeometry,body:number,light:number){
 const known=painted.get(g)??new Map<number,T.BufferGeometry>();painted.set(g,known);let own=known.get(body)
 if(!own){
  own=new T.BufferGeometry();own.index=g.index;for(const k in g.attributes)own.setAttribute(k,g.attributes[k]!)
  const old=g.attributes.color!,c=old.clone(),swap=[[new T.Color(yolk),new T.Color(body)],[new T.Color(butter),new T.Color(light)]] as const
  for(let i=0;i<c.count;i++){
   // Low parts are shaded, so it is the hue that tells, not the exact colour.
   const r=old.getX(i),g=old.getY(i),u=old.getZ(i)
   for(const [a,b] of swap){const s=r/a.r;if(s>.2&&Math.abs(g-a.g*s)+Math.abs(u-a.b*s)<.05*s){c.setXYZ(i,b.r*s,b.g*s,b.b*s);break}}
  }
  own.setAttribute('color',c);known.set(body,own)
 }
 return own
}
export function islandBus(board='복슬 버스',paint?:{body:number,light:number}){
 const p=parts??=build(),root=new T.Group(),body=new T.Group();root.name='island-bus'
 const tint=(g:T.BufferGeometry)=>paint&&paint.body!==yolk?hullIn(g,paint.body,paint.light):g,doors=busDoors(tint(p.leaf),p.paint);body.add(doors.mesh)
 const hull=new T.Mesh(tint(p.hull),p.paint);hull.castShadow=hull.receiveShadow=true
 const face=signFace(board,1.06,.27);face.position.set(0,eaves-.13,long+.012)
 const plate=new T.Mesh(boardShape,p.paint);plate.position.set(0,eaves-.13,long-.03);plate.castShadow=true
 const back=signFace(board,.98,.25);back.position.set(0,eaves-.13,-long-.03);back.rotation.y=Math.PI;body.add(hull,p.lamp.clone(),plate,face,back);root.add(body)
 const axles=wheelAt.map(z=>{const m=new T.Mesh(p.axle,p.paint);m.position.set(0,wheel,z);m.castShadow=true;root.add(m);return m})
 return {root,body,doors,roll(metres:number,t:number,speed:number,push=0){
  for(const a of axles)a.rotation.x=metres/wheel
  body.position.y=speed>.1?.012*Math.sin(t*19)*Math.min(1,speed/6):.006*Math.sin(t*9)
  body.rotation.x=-.035*push
 }}
}
const boardShape=(()=>{const g=new T.BoxGeometry(1.16,.36,.08),c=new T.Color(cocoa),n=g.attributes.position!.count;g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[c.r,c.g,c.b]).flat(),3));return g})()
export type IslandBus=ReturnType<typeof islandBus>
