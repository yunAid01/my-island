import type * as T from 'three'
import {type Mason,type P3,PI,cos,mason,sides,sin,tau} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {blossom,rosette} from './greenery.ts'
import {feather,wing} from './plumage.ts'
import {motes} from './motes.ts'

// The harp of heaven: a winged lyre of ivory and gold resting on a bank of
// cloud. Chimes hang from two crooks and swing when the wind passes.
const ivory=[0xfdf3e2,0xf6e8d6,0xfff9ee],gold=0xf2bb48,blue=0x8fc4f5,pink=0xffc6dc
export const skyFloor:Floor={wall:[0xd9cbbd,0xe5d8ca,0xccbeb4],kerb:ivory,slab:[0xf0e4d4,0xe8dccf,0xf7ecdd],trim:gold,lamp:0xfff0b4,leaf:[0x6cc47a,0x8fd989,0x54ad6d]}
const y0=top+1.05,z0=-.75,bar=7.1

function cloud(k:Mason,list:readonly (readonly [number,number,number,number])[]){
 for(const [x,z,r,up] of list)k.orb((p)=>p.y<-.35?0xbcd3f2:p.y<.1?0xe4eefb:0xffffff,x,top+up,z,[r*1.12,r*.8,r],12)
}
function lyre(k:Mason){
 k.as({cap:0},()=>{
  // Plinth in three round steps with a gold bead between them.
  k.lathe(ivory[1]!,0,top,z0,[[2.5,0],[2.5,.3],[2.3,.4],[2.05,.4],[2.05,.72],[1.85,.82],[1.5,.82],[1.5,1.1],[0,1.1]],28)
  k.as({gloss:.75},()=>{k.ring(gold,0,top+.4,z0,2.2,.07,{rx:PI/2},36);k.ring(gold,0,top+.82,z0,1.7,.06,{rx:PI/2},30)})
 })
 // The sound box: a shield with a rose in the middle.
 const box=[[0,-.12],[.8,.05],[1.28,.62],[1.3,1.2],[.95,1.55],[0,1.42],[-.95,1.55],[-1.3,1.2],[-1.28,.62],[-.8,.05]] as const
 k.panel(ivory[0]!,0,y0,z0,.95,box,undefined,.14);k.as({gloss:.75},()=>k.panel(gold,0,y0+.1,z0,1.06,box.map(([x,y])=>[x*.8,.08+y*.8] as const),undefined,.06))
 k.panel(0xffe3ee,0,y0+.18,z0,1.12,box.map(([x,y])=>[x*.7,.1+y*.7] as const),undefined,.03)
 k.within(0,y0+.72,z0+.58,{rx:PI/2},()=>blossom(k,pink,gold,0,0,0,.62,0,0))
 k.as({gloss:.8},()=>{for(let i=0;i<8;i++)k.orb(gold,.62*sin(i*tau/8),y0+.72+.42*cos(i*tau/8),z0+.57,.05,7)})
 for(const s of sides){
  // Each arm leaves the box, sweeps out and closes in a scroll.
  const curl:P3[]=[];for(let i=0;i<7;i++){const a=PI*1.05-i*.75,r=.62-.075*i;curl.push([s*(1.75+r*cos(a)),y0+5.95+r*sin(a),z0])}
  k.sweep(ivory[0]!,[[s*.75,y0+1.2,z0],[s*1.75,y0+2.2,z0],[s*2.05,y0+3.5,z0],[s*1.45,y0+4.75,z0],...curl.slice(0,6)],u=>.3-.18*u,34,10)
  k.as({gloss:.75},()=>{
   k.sweep(gold,[[s*.8,y0+1.35,z0+.27],[s*1.72,y0+2.25,z0+.27],[s*1.99,y0+3.5,z0+.25],[s*1.42,y0+4.7,z0+.22]],()=>.045,16,5)
   k.orb(gold,s*1.77,y0+5.93,z0,.2,10);for(const [x,y] of [[1.5,1.95],[1.62,4.42]] as const)k.ring(gold,s*x,y0+y,z0,.29,.07,{rx:PI/2,ry:0,rz:0},16)
  })
  k.within(s*1.2,y0+1.55,z0-.3,{ry:-s*.25,s:.98},()=>wing(k,s,[[.2,0,0],[1.0,.55,-.1],[1.8,1.35,-.05],[2.35,2.3,.05]],ivory[1]!,[[0xfffdf6,blue],[0xffffff,0xbfe0fb],[0xfff6e6,0xffe0ec]],.26))
 }
 // Cross bar with a tuning peg for every string; the strings end in the box.
 k.as({gloss:.7},()=>{k.sweep(gold,[[-1.75,bar,z0],[-.8,bar+.22,z0],[0,bar+.12,z0],[.8,bar+.22,z0],[1.75,bar,z0]],()=>.13,18,8)})
 for(let i=-4;i<=4;i++){
  const x=i*.24,lift=.12+.1*Math.abs(sin(i*.62))
  k.as({glow:.45,gloss:.6},()=>k.post(i%2?0xfff0b0:0xfffbe8,x,y0+1.3,z0+.14,.018,.018,bar+lift-y0-1.3,5))
  k.orb(gold,x,bar+lift,z0+.14,[.06,.1,.08],6)
 }
 // A star rides on the bar, held by its own stem.
 k.post(gold,0,bar+.15,z0,.07,.05,.5,8)
 k.as({glow:.55,gloss:.6},()=>k.panel(0xffe07a,0,bar+1.2,z0,.26,Array.from({length:10},(_,i)=>{const r=i%2?.3:.66,a=i*PI/5;return [r*sin(a),r*cos(a)] as const}),undefined,.07))
}
export function sky(k:Mason,group:T.Object3D){
 lyre(k)
 cloud(k,[[-3.1,-1.9,.95,.34],[-2.3,-2.4,.75,.3],[-3.9,-1.1,.62,.22],[3.1,-1.9,1,.36],[2.2,-2.5,.7,.28],[3.95,-1.05,.6,.2],[-2.75,.35,.62,.2],[2.75,.35,.6,.2],[-3.4,.2,.42,.12],[3.35,.15,.45,.12]])
 const chimes=mason(9)
 for(const s of sides){
  // A shepherd's crook on a foot; the chime hangs from its hook.
  k.lathe(ivory[1]!,s*3.75,top,1.75,[[.34,0],[.34,.12],[.18,.26],[.1,.3],[0,.3]],12)
  k.as({gloss:.7},()=>k.sweep(gold,[[s*3.75,top+.25,1.75],[s*3.78,top+1.8,1.75],[s*3.7,top+2.85,1.75],[s*3.3,top+3.2,1.75],[s*2.95,top+2.9,1.75]],u=>.075-.03*u,18,7))
  rosette(k,[0x6cc47a,0x8fd989],s*3.95,top,2.05,{count:6,long:.5,wide:.07,droop:.5,lift:.5,steps:2});blossom(k,pink,0xfff2b0,s*3.5,top+.1,2.25,.17);blossom(k,0xffffff,gold,s*3.95,top+.1,2.4,.14)
 }
 const bells=sides.map(s=>{
  const c=s<0?chimes:mason(11)
  c.as({gloss:.75},()=>{c.post(gold,0,-.32,0,.012,.012,.32,4);c.lathe(gold,0,-.42,0,[[.32,0],[.32,.05],[.12,.12],[0,.12]],14)
   for(let i=0;i<6;i++){const a=i*tau/6,l=.55+.12*i;c.post(0xfff3d0,.24*sin(a),-.42-l,.24*cos(a),.008,.008,l,4);c.post([0xbfe0fb,0xffd9e8,0xfff0b4][i%3]!,.24*sin(a),-.5-l,.24*cos(a),.05,.05,l-.02,7)}
   c.post(gold,0,-1.2,0,.01,.01,.85,4);feather(c,0,-1.15,0,PI,.6,.12,0xffffff,blue)})
  const m=c.finish(group,s<0?'chimes':'chimes-right',{cap:0xffffff});m.position.set(s*2.95,top+2.9,1.75);return m
 })
 const seeds=motes(group,Array.from({length:18},(_,i)=>[4*sin(i*2.4)*((i%6+2)/7),top+.5+(i%4)*.7,2.6*cos(i*2.4),.05+.02*(i%3)] as const),[0xfff2b0,0xffffff,0xffd3e4],{rise:4.6,wide:1.4,sway:.35,every:11,glow:.55})
 return (t:number)=>{bells.forEach((b,i)=>b.rotation.set(.07*sin(t*1.3+i),0,.13*sin(t*.9+i*1.7)+.05*sin(t*2.3)));seeds(t)}
}
