import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'
import {brass,cream,cut,darkOak,disc,hoop,iron,oak,turned} from '../parts.ts'
import {bench,platform,type Look} from './platform.ts'

// 아침먹고역: the ticket office is a loaf fresh from the tin, with a fried-egg
// clock over the counter and a kettle for a chimney.
const look:Look={deck:0xe8d8b8,edge:0xfbf2de,post:0x5b8f8a,cap:0xf0b33f,sign:['#fffaf0','#e6a531','#6d4428']}
const crust=0xb8713a,crumb=0xf6ddb0,butter=0xffd75e
function loaf(w:number,h:number){
 // The outline of a slice: straight sides, a waist and two soft shoulders.
 const s=new T.Shape(),r=w/2
 s.moveTo(-r+.12,0);s.lineTo(r-.12,0);s.quadraticCurveTo(r,0,r,.14);s.lineTo(r,h*.56)
 s.bezierCurveTo(r+.42,h*.66,r+.36,h*.98,r*.52,h);s.quadraticCurveTo(0,h*1.09,-r*.52,h);s.bezierCurveTo(-r-.36,h*.98,-r-.42,h*.66,-r,h*.56)
 s.lineTo(-r,.14);s.quadraticCurveTo(-r,0,-r+.12,0);return s
}
function slice(k:Joiner,x:number,y:number,z:number,size:number,turn:{rx?:number,ry?:number,rz?:number}={}){
 k.within(x,y,z,turn,()=>{cut(k,crust,loaf(size,size*1.05),-.05,.09);cut(k,crumb,loaf(size*.86,size*.92),.035,.02)})
}
function egg(k:Joiner,x:number,y:number,z:number,r:number){
 // The white spreads unevenly; the yolk is the clock face.
 const s=new T.Shape();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,q=r*(1.5+.13*Math.sin(3*a+.6)+.09*Math.sin(5*a+1.4));if(i)s.lineTo(Math.cos(a)*q,Math.sin(a)*q*.9);else s.moveTo(Math.cos(a)*q,Math.sin(a)*q*.9)}
 k.within(x,y,z,{},()=>{
  const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:3,curveSegments:8});k.put(g,0xfffdf5,0,0,0,undefined,0);g.dispose()
  k.ball(0xffb52e,0,0,.09,r,r,.13);for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(0x9a5a22,Math.sin(a)*r*.76,Math.cos(a)*r*.76,.185,i%3?.02:.036,i%3?.045:.085,.02,{rz:-a})}
  for(const [a,l] of [[-1.05,.4],[1.05,.58]] as const)k.box(0x6d4428,Math.sin(a)*r*l/2,Math.cos(a)*r*l/2,.232,.045,r*l,.02,{rz:-a});k.ball(0x6d4428,0,0,.235,.045)
 })
}
export const breakfastStation=()=>platform(223,'아침먹고역','든든하게 먹고 출발',11,look,3.75,({k,glow})=>{
 k.within(-1.1,0,-4.35,{},()=>{
  const w=4.3,h=3.35
  cut(k,crust,loaf(w,h),0,2.05,.01,20);cut(k,crumb,loaf(w-.34,h-.24),2.03,.05,.01,20)
  // The heel of the loaf faces the footpath: crumb, a round window and a door.
  k.within(0,0,.02,{ry:Math.PI},()=>{cut(k,crumb,loaf(w-.34,h-.24),0,.05,.01,20);disc(k,crust,-.75,1.55,.06,.52,.1);disc(k,0x5a3b2b,-.75,1.55,.1,.42,.05);k.box(cream,-.75,1.55,.15,.05,.82,.03);k.box(cream,-.75,1.55,.15,.82,.05,.03)
   k.box(darkOak,.85,.86,.05,1.02,1.7,.08);k.box(0x5b8f8a,.85,.86,.1,.86,1.6,.05);for(const y of [.5,1.2])k.box(0x4b7b77,.85,y,.13,.6,.46,.02);k.ball(brass,.54,.84,.15,.045);k.box(oak,.85,.03,.3,1.2,.1,.5);slice(k,0,2.42,.13,.55)})
  glow.add(new T.CircleGeometry(.41,28),-1.1+.75,1.55,-4.35-.11,Math.PI)
  // Oven-browned ridge lines run back over the loaf.
  for(const u of [-.6,0,.6])k.within(u*1.55,h+.03-.13*Math.abs(u),1.02,{rx:Math.PI/2,rz:u*-.16},()=>k.ball(0xd4934f,0,0,0,.13,.86,.06))
  // Counter window with a striped awning, and the door beside it.
  const front=2.09
  k.box(oak,-.72,1.42,front,2.06,1.3,.06);k.box(0x5a3b2b,-.72,1.44,front+.02,1.86,1.12,.05);glow.box(-1.82,1.92,-4.35+front+.045,1.7,.1,.02)
  for(let i=0;i<2;i++)k.box(cream,-.72,1.2+i*.4,front+.05,1.8,.035,.05);for(let i=0;i<7;i++)slice(k,-1.45+i*.25,1.23,front+.09,.17,{ry:.35});for(let i=0;i<5;i++){turned(k,[0xe05a4a,butter,0x7a4a8a][i%3]!,-1.4+i*.34,1.62,front+.09,[[.06,0],[.065,.13],[.05,.16]],10);k.pole(cream,-1.4+i*.34,1.795,front+.09,.055,.03)}
  k.box(oak,-.72,.86,front+.2,2.3,.09,.5);for(const s of [-1,1])k.box(oak,-.72+s*.95,.68,front+.1,.08,.3,.3,{rx:.5})
  k.within(-.72,2.18,front+.02,{},()=>{for(let i=0;i<9;i++)k.box(i%2?cream:0xf0b33f,(i-4)*.255,-.03,.3,.25,.045,.72,{rx:.42},.02);k.valance([0xf0b33f,cream],0,-.17,.63,2.3,9,.2)})
  // Breakfast waiting on the counter.
  turned(k,0x8fc3cf,-1.55,.905,front+.24,[[0,0],[.17,.015],[.2,.04],[.17,.03],[0,.02]],18);slice(k,-1.55,.95,front+.24,.2,{rx:-1.35});k.box(butter,-1.54,1.01,front+.2,.08,.04,.07,{ry:.5})
  turned(k,cream,-.98,.905,front+.26,[[.08,0],[.095,.13],[.08,.13],[.07,.03],[0,.03]],14);hoop(k,cream,-.86,.97,front+.26,.04,.013);turned(k,0xf2f6f4,.1,.905,front+.2,[[.09,0],[.09,.2],[.045,.3],[.045,.36],[.055,.37],[0,.37]],14);k.pole(0x6aa7c9,.1,1.29,front+.2,.05,.03)
  const door=new T.Shape();door.moveTo(-.44,0);door.lineTo(.44,0);door.lineTo(.44,1.45);door.absarc(0,1.45,.44,0,Math.PI,false);door.closePath()
  k.within(1.2,.02,front-.02,{},()=>{cut(k,darkOak,door,0,.05);const g=new T.ExtrudeGeometry(door,{depth:.05,bevelEnabled:false,curveSegments:14});g.scale(.86,.93,1);k.put(g,0x5b8f8a,0,.02,.02);g.dispose();k.ball(brass,.28,.86,.1,.045);for(const y of [.4,.86])k.box(0x4b7b77,0,y,.075,.52,.3,.02)})
  glow.add(new T.CircleGeometry(.17,20),1.2-1.1,1.52,-4.35+front+.065);hoop(k,brass,1.2,1.52,front+.07,.18,.02)
  egg(k,0,2.76,front+.02,.37)
  // An enamel kettle steams away as the chimney.
  k.within(1.3,h-.08,.75,{ry:-.5},()=>{turned(k,0x5b8f8a,0,0,0,[[.3,0],[.42,.06],[.44,.22],[.34,.42],[.16,.5],[.16,.53],[0,.55]],24);hoop(k,cream,0,.2,0,.442,.018,{rx:Math.PI/2});k.ball(0xf0b33f,0,.6,0,.065);k.tube(0x5b8f8a,.065,[[.36,.16,0],[.56,.24,0],[.64,.42,0],[.74,.5,0]],8);k.tube(brass,.025,[[-.3,.42,0],[-.2,.78,0],[.2,.78,0],[.3,.42,0]],6)})
 })
 // A two-seat breakfast table, its parasol a slice of orange.
 k.within(2.75,0,-3.65,{},()=>{
  turned(k,iron,0,0,0,[[.26,0],[.24,.04],[.04,.08],[.035,.7],[.12,.74]],14);turned(k,cream,0,.74,0,[[0,0],[.52,0],[.54,.03],[.5,.05],[0,.05]],28);k.pole(cream,0,1.5,0,.03,1.6)
  const g=new T.ConeGeometry(1.12,.42,20,1,true);k.put(g,0xf59a32,0,2.36,0,undefined,0);g.dispose();for(let i=0;i<10;i++)k.within(0,2.37,0,{ry:i*Math.PI/5},()=>k.box(0xffe2a4,0,.0,.58,.05,.025,1.12,{rx:.36}));hoop(k,0xffe2a4,0,2.16,0,1.1,.035,{rx:Math.PI/2});k.ball(0x6c9a58,0,2.62,0,.07)
  for(const s of [-1,1])k.within(s*.82,0,0,{},()=>{for(let i=0;i<3;i++){const a=i*2.09;k.tube(oak,.028,[[0,.42,0],[Math.sin(a)*.2,0,Math.cos(a)*.2]],5)};turned(k,s>0?0xe8804f:0x5b8f8a,0,.42,0,[[0,0],[.23,0],[.25,.05],[.2,.09],[0,.09]],18)})
  turned(k,0x8fc3cf,-.2,.79,.1,[[0,0],[.13,.01],[.15,.03],[0,.015]],16);k.ball(0xfffdf5,-.2,.815,.1,.1,.02,.085);k.ball(0xffb52e,-.19,.83,.1,.04,.03,.04);turned(k,cream,.2,.79,.05,[[.05,0],[.06,.09],[.05,.09],[0,.02]],12)
 })
 bench(k,-4.35,-3.3,1.4);k.pot(0xf0b33f,0x6c9a58,0xfffdf5,-5.05,-4.3,1.3)
})
