import * as T from 'three'
import {railJoiner,turned,cut,panes} from '../island-rail/parts.ts'
import {buildingPaint,firedStone} from '../parts/material-grain.ts'
import {bead,painter,vec} from '../parts/soft-shapes.ts'
import {cushion,plainly,rock,roundness} from './stones.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {tileCone} from './pieces/roof.ts'

// Castle pieces. Wall ends are round, so any two meet cleanly at any angle. The
// footing is a model of its own, laid only where a piece stands on the ground.
const pale=0xe9e1d0,mid=0xd6ccb9,warm=0xf5eee0,cool=0xd3d0c8,joint=0xa89d8b,gold=0xeebb52,red=0xdb5f50,deep=-.9,half=.35
const {sin,cos,PI}=Math,tones=[pale,mid,warm,pale,cool,pale]
function capsule(run:number,r:number){
 const s=new T.Shape(),e=run/2
 s.moveTo(-e,-r);s.lineTo(e,-r);s.absarc(e,0,r,-PI/2,PI/2,false);s.lineTo(-e,r);s.absarc(-e,0,r,PI/2,PI*1.5,false)
 return s
}
// One course of a wall: a flat outline raised from y to y+h.
function course(k:Joiner,c:number,run:number,r:number,y:number,h:number){
 const g=new T.ExtrudeGeometry(capsule(run,r),{depth:h,bevelEnabled:false,curveSegments:roundness()});g.rotateX(-PI/2)
 k.put(g,c,0,y,0,undefined,.01);g.dispose()
}
// Stones of uneven length in a course. Every row starts and ends on the joint.
const rows=[[.62,.42,.54,.42],[.34,.6,.46,.6],[.56,.5,.38,.56],[.4,.52,.62,.46]] as const
function wall(k:Joiner,run:number,slit=false){
 course(k,joint,run,half-.045,0,1.59)
 course(k,mid,run,half+.03,0,.15);course(k,warm,run,half+.02,1.49,.11)
 for(const s of [0,1])k.within(0,0,0,{ry:s*PI},()=>{
  // The round end, seen wherever a wall stops.
  for(let j=0;j<4;j++)for(let i=0;i<3-j%2;i++)k.within(run/2,0,0,{ry:(j%2?i-.5:i-1)*1.05+PI/2},()=>cushion(k,tones[(i*2+j+s)%6]!,0,.318+j*.334,half-.075,j%2?.4:.36,.318,.07,.03,.03))
  for(let j=0;j<4;j++){
   const list=run>1?rows[(j+s)%4]!:rows[(j+s)%4]!.slice(j%2,j%2+2),scale=run/list.reduce((a,b)=>a+b,0)
   let x=-run/2
   list.forEach((part,i)=>{
    const w=part*scale,a=x,b=x+w;x=b
    const lay=(from:number,to:number)=>{if(to-from>.07)cushion(k,tones[(i*5+j*2+s)%6]!,(from+to)/2,.318+j*.334,half-.05,to-from-.018,.318,.055,.03,.03)}
    if(slit&&(j===1||j===2)&&a<.25&&b>-.25){lay(a,Math.min(b,-.25));lay(Math.max(a,.25),b)}else lay(a,b)
   })
  }
  if(slit){
   k.box(0x4a3f3a,0,.82,half-.04,.2,.62,.02)
   for(const x of [-.175,.175])for(let j=0;j<2;j++)cushion(k,j?warm:pale,x,.65+j*.32,half-.04,.15,.31,.08,.025)
   cushion(k,warm,0,1.12,half-.04,.54,.15,.09,.025);cushion(k,mid,0,.46,half-.04,.54,.09,.1,.02)
  }
 })
}
function merlons(k:Joiner){
 course(k,mid,2,half,0,.2);course(k,warm,2,half+.02,.17,.05)
 for(const x of [-.667,0,.667]){
  k.box(joint,x,.4,0,.42,.4,.56)
  for(const s of [0,1])k.within(x,0,0,{ry:s*PI},()=>{cushion(k,tones[s+1]!,-.115,.425,.27,.225,.36,.04,.025);cushion(k,pale,.115,.425,.27,.225,.36,.04,.025)})
  for(const s of [-1,1])k.within(x,0,0,{ry:s*PI/2},()=>cushion(k,mid,0,.425,.2,.58,.36,.04,.03))
  rock(k,warm,x,.665,0,.52,.11,.68,{power:7,rough:0})
 }
}
function ring(k:Joiner,c:number,r:number,y:number,h:number,n=24){const g=new T.CylinderGeometry(r,r,h,n);k.put(g,c,0,y+h/2,0,undefined,.01);g.dispose()}
function drum(k:Joiner){
 ring(k,joint,1.12,0,1.59);turned(k,mid,0,0,0,[[1.2,0],[1.2,.12],[1.15,.16]],24);ring(k,warm,1.19,1.49,.11)
 for(let j=0;j<4;j++)for(let i=0;i<13;i++){
  const a=(i+(j%2)*.5+.05*sin(i*4+j))/13*PI*2
  k.within(0,0,0,{ry:a},()=>cushion(k,tones[(i*5+j*2)%6]!,0,.318+j*.334,1.1,.515,.318,.07,.035,.03))
 }
}
function crown(k:Joiner){
 ring(k,mid,1.2,0,.2);ring(k,warm,1.215,.17,.07);ring(k,mid,.8,.24,.012)
 for(let i=0;i<8;i++)k.within(0,0,0,{ry:i*PI/4},()=>{
  k.box(joint,0,.42,.99,.4,.4,.3)
  for(const x of [-.105,.105])for(const s of [0,1])k.within(x,0,.99,{ry:s*PI},()=>cushion(k,tones[(i+s+(x>0?1:0))%6]!,0,.435,.14,.205,.36,.04,.025))
  for(const s of [-1,1])k.within(0,0,.99,{ry:s*PI/2},()=>cushion(k,mid,0,.435,.19,.3,.36,.035,.03))
  rock(k,warm,0,.675,.99,.48,.1,.42,{power:7,rough:0})
 })
}
function roof(k:Joiner){
 ring(k,warm,1.18,0,.1)
 tileCone(k,1.38,.08,1.98,7,[0xe0705a,0xe98068,0xd9644f,0xee8d72])
 turned(k,gold,0,1.86,0,[[.13,0],[.1,.08],[.045,.13],[.04,.18]],10);bead(k,gold,0,2.09,0,.075,.075,.075,2);k.cone(gold,0,2.22,0,.035,.2)
}
function archway(k:Joiner){
 const s=new T.Shape(),w=2.2,o=1.3
 s.moveTo(-w,0);s.lineTo(-o,0);s.lineTo(-o,1.55);s.absellipse(0,1.55,o,1,PI,0,true);s.lineTo(o,0);s.lineTo(w,0);s.lineTo(w,3.05);s.lineTo(-w,3.05);s.closePath()
 cut(k,joint,s,-.42,.84,.01,14)
 k.box(warm,0,3.13,0,4.5,.14,1.02);k.box(mid,0,3.03,0,4.42,.08,.95)
 for(const f of [0,1])k.within(0,0,0,{ry:f*PI},()=>{
  for(const x of [-1.76,1.76])for(let j=0;j<7;j++)cushion(k,tones[(j*2+(x>0?1:0)+f)%6]!,x+(j%2?.02:-.01)*Math.sign(x),.37+j*.385,.42,j%2?.86:.8,.365,.085,.035,.03)
  for(let i=0;i<11;i++){const a=(i+.5)/11*PI,key=i===5;k.within(-1.45*cos(a),1.55+1.15*sin(a),.42,{rz:Math.atan2(1.42*cos(a),1.12*sin(a))},()=>cushion(k,key?0xf0c883:i%2?pale:warm,0,0,0,key?.4:.355,key?.46:.36,key?.14:.105,.03,.02))}
  // Spandrels.
  for(const x of [-1,1])cushion(k,mid,x*.98,2.84,.42,.7,.26,.06,.035)
  for(const x of [-.36,.36])cushion(k,pale,x,2.93,.42,.5,.1,.06,.02)
 })
 for(const x of [-1.76,1.76]){k.box(mid,x,.09,0,.98,.18,1.04);for(const q of [0,1])k.within(x,0,0,{ry:PI/2+q*PI},()=>{for(let j=0;j<7;j++)if(j<4||(q?-1:1)*x<0===false)cushion(k,tones[(j+q)%6]!,0,.37+j*.385,.43,.8,.365,.035,.035,.03)})}
 for(const x of [-1.76,1.76])for(const z of [-1,1]){k.box(0x59636a,x,2.62,z*.53,.52,.035,.035);k.box(red,x,2.26,z*.535,.42,.66,.02);k.put(new T.ConeGeometry(.297,.2,4,1,false,PI/4).scale(1,1,.05),red,x,1.83,z*.535,{rz:PI});bead(k,0xffefcf,x,2.3,z*.548,.1,.1,.012,2)}
}
function pier(k:Joiner){
 k.box(joint,0,.79,0,.78,1.58,.78);rock(k,mid,0,.07,0,.95,.2,.95,{power:9,rough:0});k.box(warm,0,1.53,0,.92,.14,.92);k.box(mid,0,1.44,0,.86,.06,.86)
 for(let a=0;a<4;a++)k.within(0,0,0,{ry:a*PI/2},()=>{for(let j=0;j<4;j++){const wide=(j+a)%2;if(wide)cushion(k,tones[(j*2+a)%6]!,0,.315+j*.3,.385,.85,.285,.045,.03,.03);else for(const x of [-1,1])cushion(k,tones[(j+a+(x>0?3:0))%6]!,x*.2,.315+j*.3,.385,.385,.285,.04,.03,.03)}})
}
function flag(k:Joiner){
 turned(k,mid,0,0,0,[[.17,-.12],[.17,.03],[.12,.08],[.05,.1]],12);k.pole(0xf6ecd8,0,1.3,0,.03,2.5);bead(k,gold,0,2.59,0,.06,.07,.06,2);turned(k,gold,0,2.5,0,[[.03,-.02],[.055,0],[.055,.03],[.03,.05]],10)
 const p=painter(k),n=10,cloth=new T.Color(0xe8604f),trim=new T.Color(0xffe2a0),len=.95
 const at=(u:number,v:number)=>vec(.03+u*len*(1-.0*v),2.44-v*.62-.03*sin(u*4),.075*sin(u*6.2+.4)*u**.6)
 const lines=[0,.1,.9,1]
 for(const f of [1,-1])for(let i=0;i<n;i++)for(let j=0;j<3;j++){
  const u=i/n,w=(i+1)/n,a=.075*cos(u*6.2+.4)*6.2,nrm=vec(-a*f,0,f),c=j===1?cloth:trim,tail=(x:number,v:number)=>x>=1?1-.16*(1-Math.abs(v*2-1)):x
  const q=[[u,lines[j]!],[w,lines[j]!],[w,lines[j+1]!],[u,lines[j+1]!]].map(([x,v])=>p.dot(at(tail(x!,v!),v!),nrm,c,f>0?1:.88))
  p.face(...(f>0?[q[0]!,q[3]!,q[2]!,q[0]!,q[2]!,q[1]!]:[q[0]!,q[2]!,q[3]!,q[0]!,q[1]!,q[2]!]))
 }
 p.done()
 // A paw in the middle of the cloth, on both sides.
 for(const s of [-1,1])for(const [u,v,r] of [[.46,.58,.105],[.33,.38,.045],[.42,.27,.048],[.53,.27,.048],[.62,.38,.045]] as const){const o=at(u,v);bead(k,0xfff6e2,o.x,o.y,o.z+s*.006,r,r*.92,.014,2,{ry:-Math.atan(.075*cos(u*6.2+.4)*6.2*u**.6)})}
}
// A garden lantern of cut stone, its window lit from dusk on.
function lamp(k:Joiner){
 rock(k,mid,0,.02,0,.5,.2,.5,{power:6,rough:.02});turned(k,pale,0,.1,0,[[.15,0],[.13,.05],[.085,.09],[.08,.28],[.12,.34],[.2,.38],[.2,.42],[0,.42]],12)
 for(const x of [-.125,.125])for(const z of [-.125,.125])k.box(warm,x,.61,z,.055,.2,.055)
 for(const y of [.525,.705])k.box(warm,0,y,0,.33,.035,.33)
 const p=painter(k),stone=new T.Color(mid),top=new T.Color(warm),q=12
 const at=(r:number,i:number,y:number)=>{const a=i*2*PI/q,out=1+.14*(sin(a*2)**4);return vec(r*out*sin(a),y+(out-1)*.35*(r/.3),r*out*cos(a))}
 const loop=(r:number,y:number,rise:number,c:T.Color)=>Array.from({length:q},(_,i)=>p.dot(at(r,i,y),vec(sin(i*2*PI/q),rise,cos(i*2*PI/q)),c))
 const rings=[loop(.12,.72,-2,stone),loop(.3,.725,-1.5,stone),loop(.3,.765,.5,top),loop(.19,.835,1.6,top),loop(.08,.9,1.2,top),loop(.06,.93,.4,top)]
 for(let n=1;n<rings.length;n++)for(let i=0;i<q;i++){const j=(i+1)%q,a=rings[n-1]!,b=rings[n]!;p.face(a[i]!,a[j]!,b[j]!,a[i]!,b[j]!,b[i]!)}
 p.done();bead(k,warm,0,.965,0,.065,.07,.065,2)
}
const under=(c:number,run:number,r:number)=>(k:Joiner)=>course(k,c,run,r,deep,-deep+.02)
const footings:Record<number,(k:Joiner)=>void>={
 7:under(mid,2,half+.03),8:under(mid,1,half+.03),9:under(mid,2,half+.03),10:under(mid,2,half),
 11:k=>ring(k,mid,1.2,deep,-deep+.02),12:k=>ring(k,mid,1.2,deep,-deep+.02),13:k=>ring(k,mid,1.18,deep,-deep+.02),
 14:k=>{for(const x of [-1.76,1.76])k.box(mid,x,-.4,0,.98,.84,1.04)},15:k=>k.box(mid,0,-.4,0,.92,.84,.92)
}
const stones=new Set([7,8,9,10,11,12,14,15])
/** The same stonework for the far side of the lawn. */
export function plainCastle(code:number,footing=false){
 return stones.has(code)?plainly(()=>(footing?castleFooting(code):castlePiece(code))?.geometry):undefined
}
export function castleFooting(code:number){
 const make=footings[code]
 if(!make)return
 const k=railJoiner(761+code);make(k)
 const m=k.bake('isle-footing-'+code);m.name='footing';m.material=firedStone
 return m
}
const makers:Record<number,(k:Joiner)=>void>={7:k=>wall(k,2),8:k=>wall(k,1),9:k=>wall(k,2,true),10:merlons,11:drum,12:crown,13:roof,14:archway,15:pier,16:flag,17:lamp}
export function castlePiece(code:number){
 const make=makers[code]
 if(!make)return
 const k=railJoiner(733+code);make(k)
 const mesh=k.bake('isle-build-'+code)
 mesh.material=code===16?buildingPaint:firedStone
 if(code===17){const glass=panes();glass.box(0,.615,0,.235,.17,.235);glass.light(mesh,0xffd98a,.35,1.15)}
 return mesh
}
