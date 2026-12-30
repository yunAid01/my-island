import * as T from 'three'
import {railJoiner,turned,cut} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'

// Castle pieces. Wall ends are round, so any two meet cleanly at any angle. The
// footing is a model of its own, laid only where a piece stands on the ground.
const pale=0xefe6d5,mid=0xe2d6c1,warm=0xf5eee1,joint=0xcdbfa8,deep=-.9,half=.35
function capsule(run:number,r:number){
 const s=new T.Shape(),e=run/2
 s.moveTo(-e,-r);s.lineTo(e,-r);s.absarc(e,0,r,-Math.PI/2,Math.PI/2,false);s.lineTo(-e,r);s.absarc(-e,0,r,Math.PI/2,Math.PI*1.5,false)
 return s
}
// One course of a wall: a flat outline raised from y to y+h.
function course(k:Joiner,c:number,run:number,r:number,y:number,h:number){
 const g=new T.ExtrudeGeometry(capsule(run,r),{depth:h,bevelEnabled:false,curveSegments:5});g.rotateX(-Math.PI/2)
 k.put(g,c,0,y,0,undefined,.01);g.dispose()
}
function wall(k:Joiner,run:number,slit=false){
 course(k,joint,run,half-.03,0,1.59)
 course(k,mid,run,half+.03,0,.16)
 course(k,warm,run,half+.02,1.48,.12)
 const n=Math.round(run/.5)
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const shift=j%2?.25:0
  for(let i=0;i<n;i++){
   const x=-run/2+(i+.5)*.5+shift-.125
   if(slit&&Math.abs(x)<.3&&j>0&&j<3)continue
   k.box([pale,mid,warm,pale][(i*3+j*2+(s>0?1:0))%4]!,x,.325+j*.33,s*(half-.02),.475,.305,.06,undefined,.025)
  }
 }
 if(slit)for(const s of [-1,1]){
  k.box(0x57483f,0,.82,s*(half-.015),.16,.56,.04)
  for(const x of [-.17,.17])k.box(warm,x,.82,s*half,.12,.68,.08)
  k.box(warm,0,1.19,s*half,.5,.1,.09);k.box(warm,0,.46,s*half,.5,.08,.1)
 }
}
function merlons(k:Joiner){
 course(k,mid,2,half,0,.22)
 for(const x of [-.667,0,.667]){k.box(pale,x,.42,0,.46,.42,.6);k.box(warm,x,.665,0,.52,.09,.68)}
}
function ring(k:Joiner,c:number,r:number,y:number,h:number,n=20){const g=new T.CylinderGeometry(r,r,h,n);k.put(g,c,0,y+h/2,0,undefined,.01);g.dispose()}
function drum(k:Joiner){
 ring(k,joint,1.13,0,1.59);ring(k,mid,1.2,0,.16);ring(k,warm,1.19,1.48,.12)
 for(let j=0;j<4;j++)for(let i=0;i<14;i++){
  const a=(i+(j%2)*.5)/14*Math.PI*2
  k.within(1.14*Math.sin(a),.325+j*.33,1.14*Math.cos(a),{ry:a},()=>k.box([pale,mid,warm,pale][(i*3+j)%4]!,0,0,0,.475,.305,.07,undefined,.025))
 }
}
function crown(k:Joiner){
 ring(k,mid,1.2,0,.24);ring(k,joint,.79,.24,.012)
 for(let i=0;i<8;i++){const a=i*Math.PI/4;k.within(.99*Math.sin(a),0,.99*Math.cos(a),{ry:a},()=>{k.box(pale,0,.44,0,.42,.42,.34);k.box(warm,0,.675,0,.48,.08,.4)})}
}
function roof(k:Joiner){
 ring(k,warm,1.18,0,.1)
 const rows=5
 for(let j=0;j<rows;j++){const r0=1.38*(1-j/rows)**.92,r1=1.38*(1-(j+1)/rows)**.92,y=.08+j*.38;turned(k,j%2?0xe0705a:0xe98068,0,0,0,[[Math.max(0,r0-.16),y+.02],[r0,y],[r0*.98,y+.06],[Math.max(.02,r1),y+.42]],16)}
 k.ball(0xf0c25c,0,2.06,0,.09);k.cone(0xf0c25c,0,2.2,0,.05,.24)
}
function archway(k:Joiner){
 const s=new T.Shape(),w=2.2,o=1.3
 s.moveTo(-w,0);s.lineTo(-o,0);s.lineTo(-o,1.55);s.absellipse(0,1.55,o,1,Math.PI,0,true);s.lineTo(o,0);s.lineTo(w,0);s.lineTo(w,3.05);s.lineTo(-w,3.05);s.closePath()
 cut(k,joint,s,-.44,.88,.01,12)
 k.box(warm,0,3.12,0,4.5,.16,1.02)
 for(const z of [-.45,.45]){
  for(const x of [-1.76,1.76])for(let j=0;j<7;j++)k.box([pale,mid,warm][(j+(x>0?1:0))%3]!,x,.2+j*.4,z,j%2?.86:.8,.37,.1,undefined,.025)
  for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI;k.within(-1.42*Math.cos(a),1.55+1.12*Math.sin(a),z,{rz:Math.atan2(1.42*Math.cos(a),1.12*Math.sin(a))},()=>k.box(i===5?0xf3cf8f:i%2?pale:warm,0,0,0,.37,i===5?.44:.36,.13,undefined,.02))}
  k.box(0xd9685a,0,2.9,z*1.08,.9,.1,.06)
 }
 for(const x of [-1.76,1.76])k.box(mid,x,.09,0,.98,.18,1.04)
}
function pier(k:Joiner){
 k.box(joint,0,.79,0,.8,1.58,.8);k.box(mid,0,.08,0,.92,.16,.92);k.box(warm,0,1.53,0,.92,.14,.92)
 for(let j=0;j<4;j++)k.box([pale,mid][j%2]!,0,.31+j*.32,0,j%2?.84:.88,.295,j%2?.88:.84,undefined,.02)
}
function flag(k:Joiner){
 k.box(mid,0,0,0,.3,.2,.3);k.pole(0xf6ecd8,0,1.3,0,.035,2.5);k.ball(0xf0c25c,0,2.58,0,.07)
 const g=new T.BufferGeometry(),p:number[]=[],n=8,at=(i:number,top:boolean)=>[.03+i*.115,top?2.42-.012*i:1.8+.02*i,.07*Math.sin(i*1.05)] as const
 for(let i=0;i<n;i++){const a=at(i,true),b=at(i+1,true),c=at(i,false),d=at(i+1,false);for(const t of [a,c,b,b,c,d,b,c,a,d,c,b])p.push(...t)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 k.put(g,0xea6f5c,0,0,0,undefined,0);g.dispose()
}
const footings:Record<number,(k:Joiner)=>void>={
 7:k=>course(k,mid,2,half+.03,deep,-deep+.02),8:k=>course(k,mid,1,half+.03,deep,-deep+.02),9:k=>course(k,mid,2,half+.03,deep,-deep+.02),10:k=>course(k,mid,2,half,deep,-deep+.02),
 11:k=>ring(k,mid,1.2,deep,-deep+.02),12:k=>ring(k,mid,1.2,deep,-deep+.02),13:k=>ring(k,mid,1.18,deep,-deep+.02),
 14:k=>{for(const x of [-1.76,1.76])k.box(mid,x,-.4,0,.98,.84,1.04)},15:k=>k.box(mid,0,-.4,0,.92,.84,.92)
}
export function castleFooting(code:number){
 const make=footings[code]
 if(!make)return
 const k=railJoiner(761+code);make(k)
 const m=k.bake('isle-footing-'+code);m.name='footing'
 return m
}
const makers:Record<number,(k:Joiner)=>void>={7:k=>wall(k,2),8:k=>wall(k,1),9:k=>wall(k,2,true),10:merlons,11:drum,12:crown,13:roof,14:archway,15:pier,16:flag}
export function castlePiece(code:number){
 const make=makers[code]
 if(!make)return
 const k=railJoiner(733+code);make(k)
 return k.bake('isle-build-'+code)
}
