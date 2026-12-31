import type {Joiner} from '../parts/house-kit.ts'
import {bead,petal,ring,shade,type Spot} from './parts.ts'
// Flower heads. `open` runs from a bud (.3) to a full flower (1).
export type Head=(k:Joiner,at:Spot,s:number,open:number)=>void
const flat=(open:number)=>.12+1.2*open
export const daisy=(c:number,heart:number,n=9,tip?:number):Head=>(k,at,s,open)=>{
 k.within(at[0],at[1],at[2],{rx:.45,ry:at[0]*2},()=>{
  ring(k,c,[0,0,0],n,s*.42,s,flat(open),0,tip);if(open>.6)ring(k,shade(c,1.08),[0,.02,0],n,s*.34,s*.7,flat(open)-.35,.35,tip)
  bead(k,heart,[0,.03*s,0],s*.3,.55,true)
 })
}
export const cup=(c:number,tip?:number,heart=0xffd45c):Head=>(k,at,s,open)=>{
 ring(k,c,at,3,s*.95,s*1.15,.12+.22*open,0,tip);ring(k,shade(c,.93),at,3,s*.95,s*1.1,.2+.3*open,1.05,tip);bead(k,shade(c,.8),at,s*.3,.6)
 if(open>.6)bead(k,heart,[at[0],at[1]+s*.35,at[2]],s*.14,1.6)
}
export const trumpet=(c:number,throat:number,tip?:number):Head=>(k,at,s,open)=>{
 k.within(at[0],at[1],at[2],{rx:.75,ry:Math.atan2(at[0],at[2])},()=>{
  ring(k,c,[0,0,0],6,s*.48,s*1.25,.2+.85*open,0,tip);bead(k,throat,[0,s*.16,0],s*.17,1.2)
  if(open>.6)for(let i=0;i<4;i++){const a=i*1.57;k.tube(0xf7e6a0,.007,[[0,.1*s,0],[.12*s*Math.cos(a),.5*s,.12*s*Math.sin(a)],[.2*s*Math.cos(a),.72*s,.2*s*Math.sin(a)]],3);bead(k,0xd9823a,[.2*s*Math.cos(a),.74*s,.2*s*Math.sin(a)],.035*s+.008)}
 })
}
export const roseHead=(c:number,tip?:number):Head=>(k,at,s,open)=>{
 for(const [n,w,l,t,y] of [[5,.8,.95,1.05,0],[5,.75,.85,.72,.05],[4,.65,.75,.42,.1],[3,.5,.62,.16,.14]] as const)ring(k,shade(c,1.1-.12*y*5),[at[0],at[1]+y*s,at[2]],n,s*w,s*l,t*(.3+.7*open),y*9,tip)
}
export const bell=(c:number,lip:number):Head=>(k,at,s,open)=>{
 k.tube(0x6a9a58,.009,[[at[0],at[1]+s*.5,at[2]],[at[0],at[1]+s*.2,at[2]]],3)
 ring(k,c,[at[0],at[1]+s*.25,at[2]],5,s*.62,s*.95,Math.PI-.12-.3*open,0,lip);bead(k,shade(c,.95),[at[0],at[1]+s*.1,at[2]],s*.26,.9)
 bead(k,0xffe39a,[at[0],at[1]-s*.6,at[2]],s*.09)
}
export const iris=(colors:readonly number[]):Head=>(k,at,s,open)=>{
 for(let i=0;i<3;i++)k.within(...at,{ry:i*2.09},()=>{petal(k,colors[i%colors.length]!,[0,0,0],s*.85,s*1.1,{rx:.4+1.5*open});petal(k,0xffd84f,[0,.02,.05],s*.2,s*.5,{rx:.35+1.4*open})})
 for(let i=0;i<3;i++)k.within(...at,{ry:1.05+i*2.09},()=>petal(k,colors[(i+3)%colors.length]!,[0,0,0],s*.7,s*1.05,{rx:.16}))
}
export const orchidHead=(c:number,lip:number,tip?:number):Head=>(k,at,s,open)=>{
 k.within(at[0],at[1],at[2],{rx:.15,ry:at[0]},()=>{
  for(const [a,w,l] of [[0,.5,.95],[2.2,.5,.95],[-2.2,.5,.95],[1.35,.95,1],[-1.35,.95,1]] as const)petal(k,c,[0,0,0],s*w*(.4+.6*open),s*l,{rz:a,rx:.1},tip)
  petal(k,lip,[0,0,.03],s*.6,s*.62,{rz:Math.PI,rx:-.55});bead(k,0xffe27a,[0,0,.05],s*.13)
 })
}
export const puff=(c:number):Head=>(k,at,s,open)=>{
 if(open<.6){bead(k,shade(c,.9),at,s*.45,1.2,true);return}
 bead(k,0xd8cfa8,at,s*.16)
 for(let i=0;i<20;i++){const y=1-2*(i+.5)/20,r=Math.sqrt(1-y*y),a=i*2.4;petal(k,c,[at[0]+s*.12*r*Math.cos(a),at[1]+s*.12*y,at[2]+s*.12*r*Math.sin(a)],s*.42,s*.75,{rz:-Math.acos(y)*Math.cos(a),rx:Math.acos(y)*Math.sin(a)})}
}
/** Many small flowers in one round ball, for hydrangeas. */
export const cluster=(colors:readonly number[],heart:number):Head=>(k,at,s,open)=>{
 bead(k,shade(colors[0]!,.8),at,s*.72,.8,true)
 const n=open>.6?24:12
 for(let i=0;i<n;i++){const y=1-1.45*(i+.5)/n,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,p:Spot=[at[0]+s*.74*r*Math.cos(a),at[1]+s*.62*y,at[2]+s*.74*r*Math.sin(a)]
  if(open<.6){bead(k,colors[i%colors.length]!,p,s*.13);continue}
  k.within(p[0],p[1],p[2],{ry:Math.PI/2-a},()=>k.within(0,0,0,{rx:Math.acos(Math.max(-1,Math.min(1,y)))},()=>{ring(k,colors[i%colors.length]!,[0,0,0],4,s*.24,s*.25,1.25);bead(k,heart,[0,.012,0],s*.055)}))
 }
}
