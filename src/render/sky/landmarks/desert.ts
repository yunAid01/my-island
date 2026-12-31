import type * as T from 'three'
import {ball,both,limb,melt} from '../../parts/soft-form.ts'
import {type Mason,PI,cos,mason,sides,sin,tau} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {rosette} from './greenery.ts'
import {type Coat,wing} from './plumage.ts'
import {stream} from './flow.ts'
import {motes} from './motes.ts'

// The gate of the sun: two leaning towers of sandstone, a rounded cornice and a
// winged sun that turns on its axle. Two stone cats sit by the way through.
const stone=[0xe8bd84,0xdcae74,0xf0ca94,0xd3a068],shade=0xa9774c,gold=0xf6b93b,teal=0x2f9d97,lapis=0x2c5fa8,red=0xc9503a
export const desertFloor:Floor={wall:[0xc48f5c,0xd19d69,0xb88353],kerb:stone,slab:[0xe9c493,0xdfb783,0xf1d0a3],trim:teal,lamp:0xffcf7a,leaf:[0x6fa564,0x8fbd74,0x57925a]}
const zg=-.85,high=5.7

function pylon(k:Mason,s:number){
 const rows=9,tall=high/rows,x=s*2.75
 k.prism(shade,x,top,zg,1.4*Math.SQRT2,1.02*Math.SQRT2,high-.05,4,{s:[1,1,.78]},.01)
 // Courses lean inward with the wall; every other one is laid half a stone over.
 for(const [ry,half0,half1,out0,out1] of [[0,1.46,1.08,1.15,.85],[PI,1.46,1.08,1.15,.85],[PI/2,1.15,.85,1.46,1.08],[-PI/2,1.15,.85,1.46,1.08]] as const)k.within(x,top,zg,{ry},()=>{
  for(let j=0;j<rows;j++){
   const u=(j+.5)/rows,half=half0+(half1-half0)*u,out=out0+(out1-out0)*u,n=j%2?3:4,w=half*2/n
   for(let i=0;i<n;i++)k.tile(k.pick(stone),(i+.5)*w-half,(j+.5)*tall,out,w-.035,tall-.035,{rx:PI/2-Math.atan2(out0-out1,high)},.08)
  }
 })
 k.within(x,top,zg,{},()=>{
  // Rounded cornice with a gold bead, then the flat roof.
  k.as({gloss:.6},()=>k.block(gold,0,high-.02,0,2.3,.13,1.84))
  const out=[[0,0],[.95,0],[1.02,.2],[1.22,.48],[1.24,.6],[0,.6]] as const
  for(const q of sides)k.panel(stone[2]!,0,high+.1,0,2.5,out.map(([a,b])=>[a*q,b] as const),{ry:PI/2},.03)
  k.as({cap:.9},()=>k.block(stone[1]!,0,high+.68,0,2.36,.14,2.36))
  // Painted signs of sun, water and eye on the front of the tower.
  const lean={rx:-Math.atan2(.3,high)},at=(y:number)=>1.24-.3*y/high
  k.as({gloss:.45},()=>{
   for(const y of [1.15,4.75])k.block(y<2?teal:red,0,y,at(y)-.03,2.18-.3*y/high*2,.16,.1,lean,.02)
   k.within(0,4.05,at(4.05),lean,()=>{k.lathe(gold,0,0,0,[[0,.06],[.3,.05],[.32,0]],16,{rx:PI/2});for(let i=0;i<8;i++)k.block(gold,.46*sin(i*tau/8),.46*cos(i*tau/8)-.08,.02,.07,.17,.05,{rz:-i*tau/8},.015)})
   for(let r=0;r<3;r++)k.within(0,2.95-r*.2,at(3),lean,()=>k.sweep(lapis,[-.5,-.3,-.1,.1,.3,.5].map((x,i)=>[x,i%2?.07:-.07,.03] as const),()=>.035,10,4))
   k.within(0,2.0,at(2),lean,()=>{k.sweep(lapis,[[-.42,0,.03],[-.15,.17,.05],[.18,.15,.05],[.44,-.02,.03]],()=>.05,8,5);k.sweep(lapis,[[-.42,0,.03],[-.1,-.13,.05],[.2,-.1,.05],[.44,-.02,.03]],()=>.04,8,5);k.orb(teal,0,.01,.04,[.12,.12,.06],9);k.sweep(lapis,[[.05,-.12,.04],[.1,-.34,.03],[.3,-.38,.03]],u=>.04*(1-.4*u),6,5)})
  })
 })
}
function cat(k:Mason,s:number){
 const form=melt(.12,ball(0,.55,-.12,.36,.5,.42),limb([[0,.7,.05],[0,1.25,.12]],[.27,.2]),ball(0,1.52,.2,.27,.24,.26),both(ball(.22,.28,-.2,.2,.28,.34)),both(limb([[.14,.95,.16],[.15,.45,.34],[.15,.08,.42]],[.12,.1,.1])),both(ball(.15,.07,.5,.11,.08,.15)),both(limb([[.14,1.68,.16],[.18,1.92,.12]],[.1,.03])))
 k.within(s*1.72,top,1.55,{ry:-s*.16},()=>{
  k.as({cap:.6},()=>{k.block(shade,0,0,.02,1,.2,1.3);k.block(stone[2]!,0,.2,.02,.88,.42,1.18)})
  k.as({gloss:.35},()=>k.within(0,.6,0,{s:1.12},()=>{
   k.clay({form,paint:(_x,y,z)=>y>1.13&&y<1.27?gold:y>1.05&&y<1.13?teal:y>1.3&&z>.36&&y<1.47?0x5e4760:0x4c3a56,cell:.115},0,0,0)
   for(const e of sides){k.as({glow:.7,gloss:.8},()=>k.orb(0xffd75e,e*.115,1.56,.41,[.06,.045,.035],8));k.as({gloss:.8},()=>k.ring(gold,e*.21,1.78,.13,.045,.014,{ry:1.2},8))}
   k.sweep(0x4c3a56,[[.05,.2,-.5],[.35,.1,-.5],[.52,.1,-.1],[.45,.1,.25]],u=>.075*(1-.35*u),10,6)
  }))
 })
}
function well(k:Mason){
 // The old well keeps both of its names, one on each side of the rim.
 k.within(-3.75,top,2.25,{},()=>{
  for(let j=0;j<2;j++)for(let i=0;i<9;i++)k.block(k.pick(stone),.56*sin((i+j/2)*tau/9),j*.28,.56*cos((i+j/2)*tau/9),.42,.27,.24,{ry:(i+j/2)*tau/9})
  for(const s of sides){k.post(0x8a5a38,s*.62,.2,0,.06,.05,1.5,7);k.block(s<0?teal:red,s*.25,.62,.62,.34,.18,.05,{rx:-.2},.02)}
  k.sweep(0x9c6a42,[[-.74,1.6,0],[0,1.6,0],[.74,1.6,0]],()=>.055,2,7)
  k.sweep(0xd9c39a,[[0,1.56,0],[0,1.2,0],[0,.92,0]],()=>.018,2,4);k.lathe(0x8a5a38,0,.66,0,[[0,0],[.13,0],[.17,.26],[.14,.26],[.12,.06]],10)
 })
}
export function desert(k:Mason,group:T.Object3D){
 for(const s of sides){pylon(k,s);cat(k,s)}
 // The lintel rests on two jambs in front of the towers.
 for(const s of sides)for(let j=0;j<5;j++)k.block(k.pick(stone),s*1.36,top+j*.78,zg,.62,.765,1.5)
 k.as({cap:.7},()=>{for(let i=0;i<4;i++)k.block(k.pick(stone),(i-1.5)*.86,top+3.9,zg,.85,.62,1.6)})
 k.as({gloss:.6},()=>k.block(gold,0,top+4.5,zg,3.3,.11,1.66))
 for(const q of sides)k.panel(stone[2]!,0,top+4.6,zg,3.3,[[0,0],[.8*q,0],[.86*q,.16],[1.02*q,.38],[1.03*q,.48],[0,.48]],{ry:PI/2},.03)
 k.as({gloss:.4},()=>{for(let i=-2;i<=2;i++)k.block(i%2?teal:lapis,i*.55,top+4.05,zg+.8,.34,.3,.06,undefined,.02)})
 // Cradle of the sun, its wings bolted to the frame on both sides.
 const sun=top+6.75
 k.lathe(stone[0]!,0,top+5.06,zg,[[.62,0],[.62,.14],[.34,.26],[.26,.42],[0,.42]],16)
 k.as({gloss:.75},()=>{k.ring(gold,0,sun,zg,1.32,.09,{},36);k.post(gold,0,sun-1.36,zg,.1,.08,.2,8);k.orb(gold,0,sun+1.42,zg,.14,10)})
 const coats:readonly [Coat,Coat,Coat]=[[lapis,teal],[teal,0x7fd0c0],[0xd98a2b,0xffd76a]]
 for(const s of sides){k.as({gloss:.3},()=>k.within(s*1.2,sun-.2,zg,{s:1.05},()=>wing(k,s,[[0,0,0],[.85,.42,-.05],[1.75,.62,-.05],[2.5,1.05,0]],gold,coats,.16)))
  rosette(k,[0x6fa564,0x8fbd74,0x57925a],s*4.35,top,1.35,{count:9,long:.75,wide:.1,droop:.2,lift:.75,steps:3})}
 well(k)
 k.lathe(red,3.7,top,2.3,[[.24,0],[.36,.3],[.3,.52],[.36,.58],[.3,.58],[.24,.5],[0,.5]],14);rosette(k,[0x4fa85a,0x86cf6a],3.7,top+.48,2.3,{count:7,long:.62,wide:.11,droop:.5,lift:.85,steps:3})
 const disc=mason(13)
 disc.as({gloss:.8,glow:.4},()=>{disc.lathe(0xffc93f,0,0,0,[[0,.2],[.55,.17],[.78,.09],[.82,0],[.78,-.09],[.55,-.17],[0,-.2]],28,{rx:PI/2});for(let i=0;i<12;i++)disc.within(0,0,0,{rz:i*tau/12},()=>disc.panel(0xff9f2e,0,.98,0,.1,[[-.14,-.18],[.14,-.18],[0,.22]],undefined,.02))
  for(const q of sides)disc.post(gold,0,q>0?.8:-1.3,0,.05,.05,.5,6)})
 const face=disc.finish(group,'sun-disc',{cap:0xf0cd8a,day:.4});face.position.set(0,sun,zg)
 const pool=stream();pool.pool(-3.75,top+.42,2.25,.45,.45,2,16,3)
 const ripple=pool.finish(group,'well-water',0x1c8f99,0x7fe0d2)
 const dust=motes(group,Array.from({length:16},(_,i)=>[-4.5+(i%4)*1.2,top+.2+(i%5)*.6,2.6*cos(i*2.4),.035+.012*(i%3)] as const),[0xffe2a6,0xffd27a],{rise:1.2,wide:4.4,sway:.3,every:8,glow:.35,gloss:.1})
 return (t:number)=>{face.rotation.y=t*.45;ripple(t);dust(t)}
}
