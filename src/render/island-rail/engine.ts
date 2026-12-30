import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {brass,cream,cut,darkOak,hoop,iron,oak,panes,red,steel,turned,vault,type Panes,railJoiner} from './parts.ts'
import {axle,driveGear} from './running-gear.ts'
import {gauge} from './track.ts'

// The island engine faces +z and stands on the rail head at y 0.
const green=0x2f6d58,deep=0x24513f,axis=1.52,barrel=.6,along={rx:Math.PI/2} as const
export const engineLength=6.1,chimneyTop=new T.Vector3(0,3.06,2.02)
function boiler(k:Joiner,glow:Panes){
 turned(k,green,0,axis,-.72,[[0,0],[barrel,0],[barrel,2.42],[0,2.42]],32,along)
 for(const z of [-.55,.18,.92,1.62])hoop(k,brass,0,axis,z,barrel+.004,.02)
 // Smokebox, its dished door and the ring of clamps.
 turned(k,iron,0,axis,1.68,[[barrel+.03,0],[barrel+.03,.72],[barrel-.02,.8],[barrel-.08,.82]],32,along)
 turned(k,0x4a5055,0,axis,2.48,[[barrel-.05,0],[barrel-.09,.05],[.3,.12],[0,.14]],28,along)
 hoop(k,brass,0,axis,2.5,barrel-.1,.022);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;k.box(steel,Math.cos(a)*.46,axis+Math.sin(a)*.46,2.55,.12,.05,.05,{rz:a})}
 k.box(steel,0,axis,2.63,.05,.34,.035,{rz:.5});k.ball(brass,0,axis,2.65,.055)
 for(const s of [-1,1])k.box(steel,s*.02+.44*s,axis+.02,2.54,.1,.06,.04)
 // Saddle, chimney with a flared brass lip, sand dome, steam dome and whistle.
 k.box(iron,0,.86,2.03,.72,.36,.66)
 turned(k,iron,0,axis+.48,2.02,[[.3,0],[.27,.1],[.19,.2],[.17,.5],[.2,.78],[.26,.94]],24);turned(k,brass,0,axis+1.38,2.02,[[.2,0],[.31,.04],[.34,.12],[.31,.17],[.2,.16],[.16,.02]],24)
 turned(k,green,0,axis+.5,1.24,[[.28,0],[.25,.12],[.24,.26],[.15,.37],[0,.4]],22);hoop(k,brass,0,axis+.66,1.24,.25,.016,{rx:Math.PI/2})
 turned(k,brass,0,axis+.48,.42,[[.36,0],[.31,.1],[.29,.3],[.25,.45],[.14,.56],[0,.6]],24)
 k.pole(brass,.2,axis+.75,-.32,.028,.3);turned(k,brass,.2,axis+.88,-.32,[[.03,0],[.07,.03],[.07,.18],[.04,.22],[0,.23]],12)
 // Handrails on short stanchions.
 for(const s of [-1,1]){k.pole(brass,s*(barrel+.1),axis+.16,.86,.021,3.1,along);for(const z of [-.5,.4,1.3,2.25])k.pole(brass,s*(barrel+.045),axis+.16,z,.018,.12,{rz:Math.PI/2})}
 // Headlamp on its bracket above the smokebox door.
 k.box(iron,0,axis+.66,2.42,.16,.2,.2);turned(k,brass,0,axis+.93,2.28,[[0,0],[.17,.03],[.2,.12],[.2,.34],[.23,.37],[.2,.4]],20,along);k.cone(brass,0,axis+1.19,2.46,.09,.12)
 glow.add(new T.CylinderGeometry(.185,.185,.03,20).rotateX(Math.PI/2),0,axis+.93,2.665)
}
function frame(k:Joiner){
 for(const s of [-1,1]){
  k.box(red,s*.4,.66,.05,.1,.34,5.35);k.box(red,s*.93,1.0,.72,.42,.07,3.55);k.box(brass,s*1.145,1.0,.72,.022,.05,3.55)
  // Splashers arch over the driving wheels.
  for(const z of [.52,-.68]){const g=new T.CylinderGeometry(.56,.56,.3,20,1,false,0,Math.PI);g.rotateZ(Math.PI/2);k.put(g,green,s*.78,1.02,z,{rx:0});g.dispose();hoop(k,brass,s*.935,1.02,z,.555,.018,{ry:Math.PI/2},Math.PI)}
  // Cylinder block, its brass covers and the slide bars.
  k.pole(green,s*.84,.55,1.98,.25,.72,along);for(const z of [1.6,2.36])k.pole(brass,s*.84,.55,z,.22,.05,along);k.box(iron,s*.72,.82,1.98,.3,.2,.6)
  for(const y of [.45,.65])k.box(steel,s*.83,y,1.36,.06,.035,.5)
  k.tube(brass,.03,[[s*.52,1.3,2.1],[s*.76,1.2,2.1],[s*.84,.86,2.02]],6)
  // Steps up to the cab.
  k.box(iron,s*.96,.5,-1.75,.05,.95,.34);for(const y of [.1,.45])k.box(iron,s*1.03,y,-1.75,.26,.04,.36)
 }
 k.box(iron,0,.74,-.4,.9,.12,4.5)
 // Buffer beam, sprung buffers and a slatted cowcatcher.
 k.box(red,0,.72,2.78,2.04,.36,.14);k.box(cream,0,.72,2.86,1.86,.035,.02)
 for(const s of [-1,1]){k.pole(iron,s*.72,.72,2.95,.075,.24,along);turned(k,steel,s*.72,.72,3.05,[[0,0],[.17,0],[.165,.05],[0,.075]],18,along)}
 for(let i=0;i<9;i++){const u=(i-4)/4,x=u*.82,z=3.24-.42*Math.abs(u);k.box(i%2?red:cream,(x+u*.03)/1,.3,(z+2.86)/2,.075,.56,.055,{rx:-.72,ry:u*.3})}
 k.box(iron,0,.1,3.1,.5,.07,.08);for(const s of [-1,1])k.box(iron,s*.52,.1,2.98,.62,.07,.08,{ry:s*.42})
}
function cab(k:Joiner,glow:Panes){
 const back=-2.15,front=-.75,mid=(back+front)/2,half=1.03
 k.box(darkOak,0,.98,mid-.25,2.08,.1,1.95)
 for(const s of [-1,1]){
  // Side sheet with a round-topped window, open to the wind.
  k.within(s*half,1.02,mid,{ry:Math.PI/2},()=>{const p=new T.Shape();p.moveTo(-.7,0);p.lineTo(-.7,1.66);p.lineTo(.7,1.66);p.lineTo(.7,0);p.closePath()
   const w=roundWindow(.82,.72);w.getPoints();p.holes.push(w);cut(k,green,p,-.03,.06)
   for(const y of [.1,.6])k.box(brass,0,y,s*.037,1.24,.022,.014);for(const e of [-1,1])k.box(brass,e*.62,.35,s*.037,.022,.5,.014)
   k.box(oak,0,.76,s*.03,.9,.05,.16)})
  k.pole(brass,s*(half+.06),1.72,back+.02,.022,1.2)
 }
 // Front sheet: two round spectacles either side of the boiler.
 const f=new T.Shape();f.moveTo(-half,0);f.lineTo(-half,1.66);f.quadraticCurveTo(0,2.06,half,1.66);f.lineTo(half,0);f.closePath()
 for(const s of [-1,1]){const h=new T.Path();h.absarc(s*.6,1.28,.2,0,Math.PI*2,true);f.holes.push(h)}
 k.within(0,1.02,front,{},()=>{cut(k,green,f,-.03,.06);for(const s of [-1,1])hoop(k,brass,s*.6,1.28,.035,.2,.024)})
 for(const s of [-1,1])glow.add(new T.CircleGeometry(.19,18),s*.6,2.3,front+.01)
 // Firebox door, gauges and the driver's seat.
 k.pole(iron,0,1.58,front-.1,.5,.14,along);k.box(brass,0,1.42,front-.19,.4,.3,.03);glow.box(0,1.42,front-.215,.26,.16,.02)
 for(const [x,y] of [[-.26,1.86],[.02,1.95],[.28,1.86]] as const){k.pole(brass,x,y,front-.2,.095,.05,along);k.pole(cream,x,y,front-.23,.075,.02,along)}
 k.box(oak,.62,1.42,-1.78,.46,.08,.42);k.box(iron,.62,1.2,-1.78,.1,.42,.1)
 vault(k,cream,1.2,.42,2.72,1.95,.08,mid-.12);vault(k,red,1.23,.42,2.7,.07,.1,front+.17);vault(k,red,1.23,.42,2.7,.07,.1,back-.29)
 // Coal bunker behind, heaped a little above its rail.
 k.box(green,0,1.42,-2.62,2.06,.8,.82);k.box(brass,0,1.8,-2.62,2.1,.04,.86);for(const s of [-1,1]){for(const y of [1.17,1.67])k.box(brass,s*1.037,y,-2.62,.014,.022,.6);for(const e of [-1,1])k.box(brass,s*1.037,1.42,-2.62+e*.29,.014,.5,.022)};k.box(iron,0,1.83,-2.62,1.86,.06,.64)
 for(let i=0;i<26;i++){const g=new T.DodecahedronGeometry(.13+.06*k.roll(),0),x=(k.roll()-.5)*1.6,z=(k.roll()-.5)*.44;k.put(g,[0x2c2a31,0x3a3740,0x232128][i%3]!,x,1.9+.2*(1-Math.abs(x)/.95)*(.4+k.roll()),-2.62+z,{rx:k.roll()*3,ry:k.roll()*3},.1);g.dispose()}
 k.box(red,0,.72,-3.02,2.0,.3,.12);k.box(iron,0,.6,-3.14,.14,.12,.2)
}
function roundWindow(w:number,y:number){
 const r=w/2,p=new T.Path();p.moveTo(-r,y);p.lineTo(r,y);p.lineTo(r,y+.42);p.absarc(0,y+.42,r,0,Math.PI,false);p.closePath();return p
}
export function steamEngine(){
 const root=new T.Group(),k=railJoiner(73),glow=panes();root.name='island-steam-engine'
 boiler(k,glow);frame(k);cab(k,glow)
 // A brass nameplate with one small anchor-shaped star on each side.
 for(const s of [-1,1])k.within(s*1.075,1.37,-1.45,{ry:s*Math.PI/2},()=>{k.box(brass,0,0,0,.72,.2,.02);k.box(deep,0,0,.008,.66,.14,.02)})
 root.add(k.bake('engine-body'));glow.light(root,0xffe0a0,.25,1.15)
 const drive=driveGear(.52,-.68,.5,1.98,red),lead=[axle(.3,red,7),axle(.3,red,7)] as const
 root.add(drive.root)
 lead.forEach((m,i)=>{m.position.set(0,.3,i?-1.98:1.98);root.add(m)})
 // Where the driver stands: on the footplate, half turned to the window.
 const footplate=new T.Group();footplate.name='engine-footplate';footplate.position.set(.24,1.03,-1.5);footplate.rotation.y=.62;footplate.scale.setScalar(.655);root.add(footplate)
 return {root,footplate,roll(distance:number){drive.turn(distance/.5);for(const m of lead)m.rotation.x=distance/.3},gauge}
}
