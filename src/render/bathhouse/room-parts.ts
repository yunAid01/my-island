import * as T from 'three'
import {ice,kiln,salt,tatami} from '../../world/bathhouse/room.ts'
import {interior} from '../../world/shops/shop-interiors.ts'
import {hoop,type Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {boulder,cane,cedar,cedarLight,cypress,turned} from './kit.ts'

const outline=[[0,3.12],[.75,3.03],[1.5,2.72],[2.15,2.2],[2.62,1.5],[2.8,.8],[2.85,0]] as const
const joint=(v:number,n:number)=>Math.abs(((v*n)%1+1)%1-.5)>.45
/** Half a dome open to the front, seen from within, with a rounded arch round its mouth. */
function dome(k:Joiner,at:{x:number,z:number},wall:number,arch:number,line:number,rows:number){
 // Drafted from the top down, so that its faces look inwards.
 const curve=new T.SplineCurve(outline.map(([r,y])=>new T.Vector2(r,y))).getPoints(18)
 const g=new T.LatheGeometry(curve.reverse(),30,Math.PI/2,Math.PI);g.scale(1,1,1.02)
 const inward=g.getAttribute('normal').getX(20)*g.getAttribute('position').getX(20)<0
 if(!inward){const i=g.index!;for(let n=0;n<i.count;n+=3){const a=i.getX(n);i.setX(n,i.getX(n+1));i.setX(n+1,a)}g.computeVertexNormals()}
 k.put(g,wall,at.x,0,at.z,undefined,0,p=>{const row=Math.floor(p.y*rows),turn=Math.atan2(p.x-at.x,p.z-at.z)*2.6+(row%2)*.5;return (joint(p.y,rows)||joint(turn,1)?line:1)*(.8+.07*p.y)});g.dispose()
 const n=15
 for(let i=0;i<n;i++){
  const a=(i+.5)/n*Math.PI,x=2.93*Math.cos(a),y=Math.max(.2,3.1*Math.sin(a)**.86)
  k.box(i%2?arch:arch-0x0a0a0a,at.x+x,y,at.z+.05,.62,.46,.42,{rz:Math.atan2(3.1*Math.sin(a),2.93*Math.cos(a))},.06)
 }
}
export function kilnRoom(k:Joiner,glow:Panes){
 const {x,z}=kiln
 dome(k,kiln,0xd08a55,0xb86b42,.8,2.6)
 k.box(0xd9a066,x,.012,z-1.1,5.3,.024,3.2);k.box(0xd9a066,x,.012,z+.35,5.5,.024,.7)
 // The fire: a stone hearth, split logs and a bank of embers behind bars.
 k.stones(0x8d7f74,x,0,-6.05,1.9,1.05,.85,3,.36,0x5b4f48);k.box(0x33241f,x,.52,-5.62,1.1,.72,.06)
 for(let i=0;i<9;i++)glow.box(x-.42+i*.105,.3+.05*(i%3),-5.585,.09,.13+.05*((i*7)%3),.03)
 for(let i=0;i<3;i++)k.pole(0x6d4229,x-.28+i*.28,.42+.09*(i%2),-5.55,.07,.55,{rz:Math.PI/2+.15*(i-1)})
 for(let i=0;i<6;i++)k.pole(0x3d3a3a,x-.5+i*.2,.52,-5.5,.02,.72);k.box(0x9d8c7e,x,.96,-5.58,1.5,.16,.24)
 k.woodpile(0x9a6b45,0xe7c795,x-1.75,-5.45)
}
export function iceRoom(k:Joiner,glow:Panes){
 const {x,z}=ice
 dome(k,ice,0xbfe3f2,0xd8eef8,.86,2)
 k.box(0xd5eef7,x,.012,z-1.1,5.3,.024,3.2);k.box(0xd5eef7,x,.012,z+.35,5.5,.024,.7)
 // A frozen fountain of leaning blocks, snow at its foot and icicles overhead.
 for(let i=0;i<9;i++){const h=.6+1.2*(1-Math.abs(i-4)/5);k.box(i%2?0x9fd6ee:0xc8ebf8,x-.8+i*.2,h/2,-6.05+.12*((i*5)%3),.26,h,.3,{ry:i*.7,rz:(i-4)*-.045},.08)}
 for(let i=0;i<11;i++)k.ball(0xffffff,x-1+i*.2,.08,-5.55+.08*(i%2),.24,.15,.2)
 for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI,l=.22+.2*((i*5)%3)/2;k.cone(0xdff4fc,x+2.5*Math.cos(a),2.62*Math.sin(a)**.86-l/2+.12,z+.02,.06,-l)}
 for(const s of [-1,1])glow.box(x+s*2.05,1.5,z-1.35,.12,.42,.12)
}
export function saltRoom(k:Joiner,glow:Panes){
 const {x,z,w,d}=salt,pinks=[0xf3b9a4,0xf8cdbb,0xefaa94] as const
 // Low wall of rose salt, some bricks lit from behind.
 for(let j=0;j<3;j++)for(let i=0;i<10;i++){const u=x-w+.28+i*(w*2/10)+(j%2?.12:-.1);if((i*3+j*5)%7===1)glow.box(u,.15+j*.27,.42,.5,.24,.3);else k.box(pinks[(i+j*2)%3]!,u,.15+j*.27,.42,.52,.25,.3,undefined,.07)}
 k.box(cedarLight,x,.05,z-d-.02,w*2+.16,.1,.1);k.box(cedarLight,x,.05,z+d,w*2+.16,.1,.1);for(const s of [-1,1])k.box(cedarLight,x+s*w,.05,z,.1,.1,d*2+.1)
 k.box(0xf6c9b8,x,.02,z,w*2-.06,.045,d*2-.06)
 for(let i=0;i<150;i++){const u=(i*.618)%1,v=(i*.7548+.11)%1,g=new T.IcosahedronGeometry(.05+.04*((i*7)%5)/4,0);k.put(g,[...pinks,0xfff0e8][i%4]!,x+(u-.5)*(w*2-.25),.045,z+(v-.5)*(d*2-.25),{ry:i,rx:i*.7},.05);g.dispose()}
 // A towel and a bamboo pillow lie ready on every place.
 for(const px of [-8.4,-6.7,-5]){k.box(0xfdfbf4,px,.075,z-.35,1.05,.03,2.1);k.box(0x7fb2d6,px,.095,z+.52,1.05,.012,.09);k.pole(cane[2],px,.15,z-1.15,.1,.86,{rz:Math.PI/2})}
 for(const s of [-1,1]){const lx=x+s*(w-.35),lz=z-d+.32;k.box(cedar,lx,.09,lz,.4,.1,.36);glow.box(lx,.34,lz,.26,.42,.24)}
}
export function restFloor(k:Joiner,glow:Panes){
 const {x,z,w,d}=tatami
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){const u=x-w+(i+.5)*w*2/3,v=z-d+(j+.5)*d;k.box(i+j&1?0xc9cf8e:0xd2d69a,u,.02,v,w*2/3-.03,.05,d-.03,undefined,.02);for(const s of [-1,1])k.box(0x4d6a4a,u+s*(w/3-.05),.048,v,.08,.012,d-.03)}
 // Low table: rice punch, a basket of eggs and tangerines.
 k.box(cedarLight,x,.42,2.9,1.44,.09,.9);for(const s of [-1,1])for(const e of [-1,1])k.box(cedar,x+s*.6,.2,2.9+e*.34,.1,.4,.1)
 turned(k,0xe9b85c,x-.42,.465,2.78,[[0,0],[.08,0],[.16,.1],[.14,.1],[.13,.07],[0,.07]],16)
 turned(k,cypress,x+.32,.465,2.95,[[0,0],[.2,0],[.25,.1],[.22,.1],[.19,.04],[0,.04]],16)
 for(let i=0;i<6;i++){const a=i*1.05;k.ball(i%2?0xf39a3c:0xb27a50,x+.32+.12*Math.cos(a),.57,2.95+.12*Math.sin(a),.07,.065,.07)}k.ball(0xf39a3c,x+.32,.64,2.95,.075,.066,.075)
 for(const [sx,sz,c] of [[x,1.7,0x34507f],[4.8,2.95,0xc8433a],[8,2.95,0xe3ab49]] as const){k.box(c,sx,.075,sz,.86,.1,.8);k.ball(0xfff3d8,sx,.125,sz,.045,.02,.045)}
 // Comics and rolled towels on the wall shelf.
 k.within(9.2,0,.1,{ry:-Math.PI/2},()=>{
  for(const y of [.08,.62,1.16])k.box(cedarLight,0,y,0,1.7,.07,.55);for(const s of [-1,1])k.box(cedar,s*.85,.62,0,.08,1.24,.58)
  for(let i=0;i<22;i++)k.box([0xc8433a,0x34507f,0xe3ab49,0x6f9f5c,0xfff3d8][(i*3)%5]!,-.74+i*.07,.85,.06,.055,.36+.03*(i%3),.32)
  for(let i=0;i<10;i++)k.pole(i%3?0xfdfbf4:0xa9cfe6,-.62+(i%5)*.31,.23+.2*Math.floor(i/5)-.02,.04,.1,.46,{rx:Math.PI/2})
 })
 for(const lx of [-2.15,2.15]){k.box(cedar,lx,2.86,-6.42,.1,.1,.44);k.box(cedar,lx,2.7,-6.56,.16,.5,.06);const g=new T.SphereGeometry(.24,14,10);g.scale(1,.9,1);glow.add(g,lx,2.58,-6.24);g.dispose();hoop(k,cedar,lx,2.58,-6.24,.243,.01,{rx:Math.PI/2});k.pole(cedar,lx,2.78,-6.24,.02,.1)}
}
/** Bowls stacked on ice, eggs baking on hot stones, and the keys' rack behind the keeper. */
export function counterGoods(k:Joiner,top:number,front:number){
 const [,drink,egg]=interior('sauna').stands
 k.box(0xd9f0f8,drink!.x,top+.06,front-.38,1.1,.12,.5);for(let i=0;i<9;i++)k.box(0xeefaff,drink!.x-.45+i*.11,top+.14,front-.38+.14*(i%3-1),.1,.09,.1,{ry:i,rx:i*.4})
 for(let i=0;i<3;i++){turned(k,0xe9b85c,drink!.x-.34+i*.34,top+.13,front-.34,[[0,0],[.07,0],[.15,.1],[.135,.1],[.12,.08],[0,.08]],16);for(let j=0;j<4;j++)k.ball(0xfffdf2,drink!.x-.34+i*.34+.05*Math.cos(j*1.6),top+.212,front-.34+.05*Math.sin(j*1.6),.02,.01,.014)}
 k.box(0x4a4541,egg!.x,top+.05,front-.38,1.1,.1,.56);for(let i=0;i<16;i++)boulder(k,egg!.x-.44+(i%6)*.175,top+.11,front-.56+Math.floor(i/6)*.18,.085,.05,.07)
 for(let i=0;i<8;i++)k.ball([0xb27a50,0xc48b5c,0xa06b45][i%3]!,egg!.x-.36+(i%4)*.24,top+.2,front-.5+Math.floor(i/4)*.22,.088,.075,.07,{ry:i})
 k.box(cedarLight,0,2.0,-6.5,3.6,1.3,.08);for(let j=0;j<3;j++)for(let i=0;i<9;i++){k.box(0xf0a468,-1.52+i*.38,2.42-j*.42,-6.44,.26,.3,.05);k.ball(0xe3ab49,-1.52+i*.38,2.5-j*.42,-6.4,.03)}
}
