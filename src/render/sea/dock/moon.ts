import type {Mason,P3} from '../../sky/landmarks/mason.ts'
import {sides,PI,sin,cos} from '../../sky/landmarks/mason.ts'
import {edge,foot,free,mast,railing,stallFloor,type Dock,type Timber} from './frame.ts'
import {courses} from './causeway.ts'

// 달섬: panels of moonstone with gold seams, on slender feet that glow at the
// ankle; stars along the way and two crescents that hold a small moon.
const panel=[0xb9b8dc,0xa9a8d2,0xc8c8e6],dark=0x4c4a82,gold=0xf2c25a,light=0xcfe9ff
const planks:Timber={boards:[0x9d9ccb,0x908fc0,0xacabd6],beam:dark,trim:0x6a66a6,nail:dark,cap:.05}
export function moonDock(k:Mason,d:Dock){
 courses(k,d,{stones:panel,step:.8,deep:.14,cap:.05})
 for(const s of sides){
  k.block(dark,s*1.3,-.44,d.length/2,.26,.31,d.length-.1,{},.05);k.block(0x6a66a6,s*1.87,-.22,d.length/2,.1,.22,d.length+.04,{},.03)
  k.as({gloss:.8,glow:.25},()=>k.tile(gold,s*1.62,.014,d.length/2,.06,d.length-.3,{},.012))
 }
 const pile=(x:number,z:number)=>{
  const low=foot(d,x,z);k.prism(dark,x,low,z,.2,.12,-low-.14,8,{},.03)
  if(low<-1)k.as({glow:.9,gloss:.6},()=>k.lathe(light,x,low*.62,z,[[.17,0],[.215,.035],[.17,.07]],10))
 }
 stallFloor(k,d,planks,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.6,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,h=last?1.05:.92
  k.prism(dark,x,-.4,z,.15,.13,.62,8,{},.03);k.post(0x6a66a6,x,.2,z,.07,.05,h-.2,8)
  k.as({gloss:.8},()=>{k.lathe(gold,x,.2,z,[[.11,0],[.13,.03],[.08,.07]],10);k.lathe(gold,x,h-.04,z,[[.05,0],[.1,.03],[.05,.06]],10)})
  if(last)crescent(k,x,h,z,s);else star(k,x,h+.2,z,.17)
 }})
 railing(d,(s,a,b)=>k.as({gloss:.7},()=>{for(const [y,r] of [[.7,.026],[.4,.02]] as const)k.sweep(y>.5?gold:0x8d8ac6,[[s*edge,y,a],[s*edge,y,b]],()=>r,1,6)}))
 // Small stars set into the floor, counted down towards the train.
 for(let z=1;z<d.length-mast;z+=1.6)k.as({glow:.6,gloss:.8},()=>{for(const ry of [0,PI/4])k.tile(gold,0,.012+ry*.004,z,.2,.2,{ry},.01)})
}
function star(k:Mason,x:number,y:number,z:number,r:number){
 k.as({glow:.8,gloss:.7},()=>{for(let i=0;i<5;i++){const a=i*PI*2/5;k.gem(0xffe08a,x+r*.45*sin(a),y+r*.45*cos(a),z,r*.3,r*.62,.05,{rz:-a})}})
}
function crescent(k:Mason,x:number,y:number,z:number,s:number){
 const r=.27,path=Array.from({length:9},(_,i):P3=>{const a=.75+(2*PI-1.5)*i/8;return [x+s*r*sin(a),y+.3+r*cos(a),z]})
 k.as({gloss:.8},()=>k.sweep(gold,path,u=>.012+.07*sin(PI*u),14,7))
 k.as({glow:1,gloss:.7},()=>k.orb(light,x,y+.32,z,.125,12))
}
