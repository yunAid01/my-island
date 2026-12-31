import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,sin,cos,tau} from '../../sky/landmarks/mason.ts'
import {edge,foot,free,stallFloor,type Dock,type Timber} from './frame.ts'
import {courses} from './causeway.ts'

// 심해섬: a causeway of pale reef stone that lies on the sea floor, lit by pearls.
const stone=[0x9fb7c9,0x8ea8bf,0xb1c4d0,0x97a5c4],kerb=0x7e93b4,coral=[0xf08aa8,0xf7a27c,0xb48ae0],shell=0xf6dcd8
const planks:Timber={boards:[0x7f93b8,0x7186ad,0x8fa3c4],beam:0x4a5c86,trim:0x5d6f9c,nail:0x3b4a70,cap:.1}
export function deepDock(k:Mason,d:Dock){
 courses(k,d,{stones:stone,step:.95,deep:.22,cap:.1,wide:3.5})
 // Kerbs reach down to the sand, so the road never hangs over it.
 for(const s of sides){const n=Math.round(d.length/1.6);for(let i=0;i<n;i++){
  const z=(i+.5)*d.length/n,low=foot(d,s*1.8,z,3)
  k.as({cap:i%3?.2:.6},()=>k.block(i%4?kerb:0x8f86bd,s*1.82,low,z,.3,.1-low+.03*k.roll(),d.length/n-.05,{},.06))
 }}
 k.block(kerb,0,foot(d,0,d.length,3),d.length-.3,3.4,-foot(d,0,d.length,3)-.2,.3,{},.05)
 stallFloor(k,d,planks,(x,z)=>{const low=foot(d,x,z);k.prism(kerb,x,low,z,.22,.17,-low-.14,8,{},.04)})
 d.bays.forEach((z,i)=>{for(const s of sides){
  if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*(edge+.1)
  if(last||i%2===0)pearl(k,x,z,last?1.25:1);else reef(k,x+s*.42,foot(d,x+s*.4,z)+.3,z)
 }})
}
// A turned foot, four petals of shell and the pearl they hold.
function pearl(k:Mason,x:number,z:number,h:number){
 k.lathe(0xa9b9d2,x,.05,z,[[0,h*.7],[.1,h*.7],[.07,h*.5],[.09,h*.2],[.2,.06],[.22,0],[0,0]],10)
 k.as({gloss:.6},()=>{
  for(let i=0;i<5;i++){const a=i*tau/5;k.sweep(i%2?shell:0xf3b9c6,[[x,h*.7,z],[x+.2*sin(a),h*.7+.06,z+.2*cos(a)],[x+.27*sin(a),h*.7+.24,z+.27*cos(a)]],u=>.1-.07*u,3,5)}
  k.as({glow:.95,gloss:.9},()=>k.orb(0xdffbff,x,h*.7+.22,z,.165,9))
 })
}
function reef(k:Mason,x:number,y:number,z:number){
 const c=k.pick(coral)
 k.orb(kerb,x,y-.12,z,[.34,.2,.3],8)
 for(let i=0;i<6;i++){
  const a=i*tau/6+.5*k.roll(),h=.45+.35*k.roll(),tip:[number,number,number]=[x+.3*sin(a),y+h,z+.3*cos(a)]
  k.sweep(c,[[x,y-.05,z],[x+.13*sin(a),y+h*.5,z+.13*cos(a)],tip],u=>.07-.025*u,4,6);k.orb(0xffe1dd,...tip,.055,6)
 }
}
