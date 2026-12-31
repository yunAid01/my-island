import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,sin,cos,tau,PI} from '../../sky/landmarks/mason.ts'
import type {Fire} from '../../sky/landmarks/fire.ts'
import {edge,fittings,foot,free,railing,sagging,stallFloor,type Dock,type Timber} from './frame.ts'
import {courses} from './causeway.ts'

// 용암섬: slabs of basalt on bundled columns, black iron, chains and open fire.
const stone=[0x63505a,0x56454f,0x6f5a62],iron=0x35292f,hot=0xff6a1c
const planks:Timber={boards:[0x7a4a3c,0x693e35,0x8a5844],beam:0x46302f,trim:iron,nail:iron,cap:.1}
export function lavaDock(k:Mason,d:Dock):Fire[]{
 const flames:Fire[]=[]
 courses(k,d,{stones:stone,step:.62,deep:.2,cap:.12})
 for(const s of sides){
  k.block(0x4a3a42,s*1.3,-.5,d.length/2,.4,.32,d.length-.1,{},.05)
  k.as({gloss:.45},()=>k.block(iron,s*1.86,-.23,d.length/2,.08,.2,d.length+.04,{},.02))
 }
 const pile=(x:number,z:number)=>{
  const low=foot(d,x,z)
  for(let i=0;i<4;i++){const a=i*tau/4+.4,r=i?.17:0;k.prism(k.pick(stone),x+r*sin(a),low,z+r*cos(a),.16,.15,-low-.2-.09*i,6,{ry:i*.5},.025)}
  // Rock that stands in the heat keeps glowing a little above it.
  if(low<-1.5)k.as({glow:1},()=>k.lathe(hot,x,-1.32,z,[[.33,0],[.355,.05],[.33,.1]],10))
 }
 stallFloor(k,d,planks,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.55,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,fire=last||i%2===0,h=last?1.05:.86
  k.prism(0x4a3a42,x,-.3,z,.2,.17,.5,6,{},.04)
  k.as({gloss:.5},()=>{
   k.post(iron,x,.1,z,.08,.06,h-.1,8);k.ring(iron,x,.55,z,.085,.03,{rx:PI/2},10)
   if(!fire){k.lathe(iron,x,h-.05,z,[[0,0],[.1,.02],[.12,.1],[.05,.2],[0,.28]],8);return}
   // A bowl on three claws.
   k.lathe(iron,x,h-.06,z,[[.05,0],[.2,.05],[.27,.17],[.29,.26],[.25,.26],[.2,.17],[0,.13]],12)
   for(let j=0;j<4;j++){const a=j*tau/4+.4;k.sweep(iron,[[x+.27*sin(a),h+.08,z+.27*cos(a)],[x+.33*sin(a),h+.2,z+.33*cos(a)],[x+.28*sin(a),h+.31,z+.28*cos(a)]],u=>.03-.018*u,3,5)}
  })
  if(fire){k.as({glow:1},()=>k.orb(0xff7a22,x,h+.1,z,[.2,.07,.2],8));flames.push({x,y:h+.11,z,size:last?.44:.34,sparks:3})}
 }})
 railing(d,(s,a,b)=>{const line=sagging([s*edge,.6,a],[s*edge,.6,b],.2,9)
  k.as({gloss:.5},()=>line.slice(1).forEach((p,i)=>{const q=line[i]!;k.ring(iron,s*edge,(p[1]+q[1])/2,(p[2]+q[2])/2,.062,.02,{ry:i%2?.75:-.75,rx:Math.atan2(q[1]-p[1],p[2]-q[2]),s:[.8,1,1]},7)
   k.sweep(iron,[q,p],()=>.016,1,4)}))})
 fittings(k,d,iron,0x8d6a4c,planks.beam)
 return flames
}
