import * as T from 'three'
import {slope,type Joiner} from '../house-kit.ts'
import {litGlass} from '../window-glow.ts'
import {arch,aqua,archWindow,brick,copper,cream,gold,lathe,navy,trim} from './kit.ts'

const rib=new T.TorusGeometry(1,.05,6,18,Math.PI)
// An open arcade below, so the waiting train shines through; rooms above.
export function wing(k:Joiner,g:T.Group,s:number){
 const x=s*7
 for(let i=0;i<3;i++){
  const u=x+(i-1)*1.55
  lathe(k,cream,u,.5,1.35,[[0,0],[.24,0],[.24,.1],[.15,.18],[.14,1.7],[.23,1.86],[.23,1.98],[0,1.98]],12)
  if(i<2)arch(k,trim,u+.775,2.45,1.38,.66,.2,9,brick,.34)
 }
 k.box(cream,x,3.3,.2,3.5,.36,2.7);k.box(gold,x,3.52,.25,3.6,.08,2.8)
 for(let j=0;j<6;j++)k.box(j%2?cream:brick,x,3.72+j*.32,.15,j%2?3.34:3.28,.33,j%2?2.44:2.38,undefined,.03)
 for(const u of [-1.05,0,1.05])archWindow(k,g,x+u,3.95,1.37,.62,1.35)
 k.box(trim,x,5.68,.15,3.7,.2,2.8)
 k.within(x,0,.15,{},()=>{
  k.gable({line:slope(1.5,1.35,5,.5),y:5.75,half:1.86,fill:cream,wall:1.68,trim:gold,colors:[copper,0x277a73,0x3fa197],tile:'square',step:.34,turn:true})
  // Round dormers look out of the copper roof.
  for(const u of [-.8,.8]){k.box(cream,u,6.35,.95,.66,.72,.5);const eye=new T.TorusGeometry(.2,.06,7,18);k.put(eye,gold,u,6.4,1.22);eye.dispose();k.ball(aqua,u,6.4,1.18,.19,.19,.05);k.cone(copper,u,6.9,.98,.5,.42)}
 })
 // Banners and planters along the front.
 for(const u of [-1.55,1.55])k.within(x+u,3.15,1.72,{},()=>{k.pole(gold,0,.1,0,.03,.7,{rz:Math.PI/2});k.box(u*s<0?copper:brick,0,-.42,0,.5,1,.03);k.box(gold,0,-.5,.02,.2,.2,.02,{rz:Math.PI/4});k.cone(u*s<0?copper:brick,0,-1.02,0,.24,.24,{rx:Math.PI})})
 for(const u of [-.78,.78]){k.box(trim,x+u,.72,2.2,1.1,.42,.56);for(let j=0;j<7;j++){k.ball(0x4f9b51,x+u-.42+j*.14,.98,2.2+.1*(j%2),.13,.12,.16);k.ball([0xff8fae,0xffd55f,0xfff6ec][j%3]!,x+u-.42+j*.14,1.1+.04*(j%2),2.3-.12*(j%3),.075)}}
}
// The glass train shed runs the whole length behind.
export function shed(k:Joiner,g:T.Group,seaExpress=false){
 const r=1.62,y=4.3,z=-2.78
 const skin=new T.Mesh(new T.CylinderGeometry(r,r,17,24,1,true,0,Math.PI));skin.rotation.z=Math.PI/2;skin.rotation.y=0;skin.position.set(0,y,z)
 litGlass(skin,0xbfe8ea,.08,.62);g.add(skin)
 for(let i=0;i<=10;i++){
  const x=-8.4+i*1.68,b=rib.clone();b.scale(r+.03,r+.03,1.4);k.put(b,i%5?copper:gold,x,y,z,{ry:Math.PI/2});b.dispose()
  for(const v of [-1,1])k.pole(copper,x,2.4,z+v*r,.07,3.8)
 }
 for(const a of [.5,1,1.57,2.14,2.64])k.box(copper,0,y+(r+.02)*Math.sin(a),z+(r+.02)*Math.cos(a),17,.06,.06)
 for(const v of [-1,1])k.box(gold,0,y,z+v*r,17.1,.12,.12)
 // Platform edge and track.
 if(seaExpress){
  // Wheel plane .665 + actual train floor .8*1.25 = 1.665.
  k.box(0xd9c6a4,0,1.0475,-.85,17,1.235,1.12);k.box(0xffd45e,0,1.67,-1.39,17,.01,.12)
 }else {k.box(0xd9c6a4,0,.55,-.95,17,.12,1.1);k.box(0xffd45e,0,.62,-1.44,17,.02,.12)}
 if(!seaExpress)for(let i=0;i<20;i++)k.box(0x7d5d4c,-8.2+i*.863,.54,z+.1,.24,.08,1.7)
 if(!seaExpress)for(const v of [-.5,.5])k.box(0x9fb0ba,0,.62,z+.1+v,17,.09,.08)
}
// A rounded express from the city: pearl, teal and a gold line.
export function express(k:Joiner,g:T.Group){
 const z=-2.68,body=new T.CapsuleGeometry(.84,14.2,8,20);body.rotateZ(Math.PI/2);body.scale(1,1.02,.92)
 k.put(body,0xf8fbf7,0,1.62,z,undefined,0,p=>p.y<-.42?.62:1);body.dispose()
 for(const v of [-1,1]){
  k.box(0x1f9d98,0,1.36,z+v*.755,15,.16,.05);k.box(gold,0,1.22,z+v*.74,15,.05,.05)
  const strip=new T.Mesh(new T.PlaneGeometry(14,.5));strip.position.set(0,1.82,z+v*.782);if(v<0)strip.rotation.y=Math.PI;litGlass(strip,0x8fe4ec,.18,1.35);g.add(strip)
  for(let i=0;i<13;i++)k.box(0xf8fbf7,-6.9+i*1.15,1.82,z+v*.775,.16,.54,.05)
 }
 for(const s of [-1,1]){k.ball(navy,s*7.45,1.95,z,.42,.3,.56);for(const v of [-1,1])k.ball(0xfff0ae,s*7.72,1.28,z+v*.34,.12,.1,.12)}
}
