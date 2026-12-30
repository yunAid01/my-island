import * as T from 'three'
import {bridgeHalf,bridgeRise,roadBridges} from '../../world/homestead/roads.ts'
import {bayWidth} from '../../world/island-bus/bay.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {pileWash} from './pile-wash.ts'
import {trestle} from './trestles.ts'
import {darkOak,panes,railJoiner,turned} from '../island-rail/parts.ts'

const boards=[0xc58a55,0xb67a48,0xd29a64,0xbd8250]
// Low timber bridges out to the capes: eased planks on braced piles, a rope
// rail between turned posts and a lantern at each end.
export function capeBridge(i:number,time={value:0}){
 const piles:[number,number,number][]=[]
 const b=roadBridges()[i]!,k=railJoiner(301+i),glow=panes(),root=new T.Group();root.name='cape-bridge-'+i
 const at=(u:number)=>{
  const f=Math.max(0,Math.min(1,u))*b.length,n=Math.min(b.length-1,Math.floor(f)),t=f-n,[x,z]=b.line[n]!,[p,q]=b.line[n+1]!
  return {x:x+(p-x)*t,y:bridgeRise(b,Math.max(0,Math.min(1,u))),z:z+(q-z)*t,yaw:Math.atan2(p-x,q-z)}
 }
 // Metres of lay-by beside the deck, on its left (1) or right (-1).
 const extra=(u:number,s:number)=>bayWidth(b.length,u*b.length,-s)
 const planks=Math.round(b.length/.42)
 for(let j=0;j<planks;j++){
  const u=(j+.5)/planks,p=at(u),slope=Math.atan2(at(u+.01).y-at(u-.01).y,b.length*.02)
  // Each plank runs on over the lay-by where a minibus stands.
  const right=extra(u,-1),left=extra(u,1)
  k.within(p.x,p.y,p.z,{ry:p.yaw,rx:0},()=>k.box(boards[(j*7+i)%4]!,(left-right)/2,-.06,0,bridgeHalf*2+left+right+.06*Math.sin(j*2.4),.11,.4,{rx:-slope},.05))
 }
 const posts=Math.round(b.length/3.1),side=(u:number,s:number,y:number):[number,number,number]=>{const p=at(u),out=s*(bridgeHalf-.04)+Math.sign(s)*extra(u,Math.sign(s));return [p.x+Math.cos(p.yaw)*out,p.y+y,p.z-Math.sin(p.yaw)*out]}
 for(let j=0;j<=posts;j++){
  const u=j/posts
  trestle(k,glow,side,i,j,posts)
  for(const s of [-1,1]){
   const [x,y,z]=side(u,s,0),bed=Math.min(y-.5,homeHeight(x/span,z/span)*rise-.4)
   k.pole(darkOak,x,(bed+y)/2,z,.15,y-bed);piles.push([x,z,.15])
   turned(k,0x8d5a37,x,y-.05,z,[[.1,0],[.085,.2],[.07,.86],[.11,.92],[.11,1],[.05,1.08],[0,1.1]],10)
   // A second pile carries the seam between the deck and the lay-by.
   if(extra(u,s)>1){const p=at(u),d=s*(bridgeHalf-.1),a=p.x+Math.cos(p.yaw)*d,c=p.z-Math.sin(p.yaw)*d,foot=Math.min(p.y-.6,homeHeight(a/span,c/span)*rise-.4);k.pole(darkOak,a,(foot+p.y-.3)/2,c,.15,p.y-.3-foot);piles.push([a,c,.15])}
   if(j<posts)for(const [h,drop,r] of [[.9,.13,.035],[.48,.1,.026]] as const)k.tube(0xe2bd75,r,[0,.25,.5,.75,1].map(t=>side(u+t/posts,s,h-drop*4*t*(1-t))),5)
  }
 }
 // Two long beams carry the planks.
 for(const s of [-1,1])k.tube(darkOak,.1,Array.from({length:planks>40?18:12},(_,j,n=planks>40?17:11)=>{const p=at(j/n);return [p.x+Math.cos(p.yaw)*s*1.1,p.y-.2,p.z-Math.sin(p.yaw)*s*1.1] as [number,number,number]}),6)
 pileWash(root,piles,time)
 root.add(k.bake('cape-bridge-timber'));glow.light(root)
 return root
}
export const bridgeCount=()=>roadBridges().length
