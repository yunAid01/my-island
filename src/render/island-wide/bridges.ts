import * as T from 'three'
import {bridgeHalf,bridgeRise,roadBridges} from '../../world/homestead/roads.ts'
import {homeHeight} from '../../world/home.ts'
import {rise,span} from '../../world/harbor.ts'
import {brass,darkOak,panes,railJoiner,turned} from '../island-rail/parts.ts'

const boards=[0xc58a55,0xb67a48,0xd29a64,0xbd8250]
// Low timber bridges out to the capes: eased planks on braced piles, a rope
// rail between turned posts and a lantern at each end.
export function capeBridge(i:number){
 const b=roadBridges()[i]!,k=railJoiner(301+i),glow=panes(),root=new T.Group();root.name='cape-bridge-'+i
 const at=(u:number)=>{
  const f=Math.max(0,Math.min(1,u))*b.length,n=Math.min(b.length-1,Math.floor(f)),t=f-n,[x,z]=b.line[n]!,[p,q]=b.line[n+1]!
  return {x:x+(p-x)*t,y:bridgeRise(b,Math.max(0,Math.min(1,u))),z:z+(q-z)*t,yaw:Math.atan2(p-x,q-z)}
 }
 const planks=Math.round(b.length/.42)
 for(let j=0;j<planks;j++){
  const u=(j+.5)/planks,p=at(u),slope=Math.atan2(at(u+.01).y-at(u-.01).y,b.length*.02)
  k.within(p.x,p.y,p.z,{ry:p.yaw,rx:0},()=>k.box(boards[(j*7+i)%4]!,0,-.06,0,bridgeHalf*2+.06*Math.sin(j*2.4),.11,.4,{rx:-slope},.05))
 }
 const posts=Math.round(b.length/3.1),side=(u:number,s:number,y:number):[number,number,number]=>{const p=at(u);return [p.x+Math.cos(p.yaw)*s*(bridgeHalf-.04),p.y+y,p.z-Math.sin(p.yaw)*s*(bridgeHalf-.04)]}
 for(let j=0;j<=posts;j++){
  const u=j/posts,end=j===0||j===posts
  for(const s of [-1,1]){
   const [x,y,z]=side(u,s,0),bed=Math.min(y-.5,homeHeight(x/span,z/span)*rise-.4)
   k.pole(darkOak,x,(bed+y)/2,z,.13,y-bed)
   turned(k,0x8d5a37,x,y-.05,z,[[.1,0],[.085,.2],[.07,.86],[.11,.92],[.11,1],[.05,1.08],[0,1.1]],10)
   if(end){k.pole(brass,x,y+1.12,z,.035,.1);k.box(0x3d4247,x,y+1.2,z,.24,.04,.24);glow.box(x,y+1.36,z,.17,.28,.17);k.cone(0x3d4247,x,y+1.57,z,.19,.16)}
   if(j<posts)for(const [h,drop,r] of [[.9,.13,.035],[.48,.1,.026]] as const)k.tube(0xe2bd75,r,[0,.25,.5,.75,1].map(t=>side(u+t/posts,s,h-drop*4*t*(1-t))),5)
  }
  const [a,h,c]=side(u,-1,-.24),[d,,f]=side(u,1,-.24);k.tube(darkOak,.075,[[a,h,c],[d,h,f]],6)
 }
 // Two long beams carry the planks.
 for(const s of [-1,1])k.tube(darkOak,.1,Array.from({length:planks>40?18:12},(_,j,n=planks>40?17:11)=>{const p=at(j/n);return [p.x+Math.cos(p.yaw)*s*1.1,p.y-.2,p.z-Math.sin(p.yaw)*s*1.1] as [number,number,number]}),6)
 root.add(k.bake('cape-bridge-timber'));glow.light(root)
 return root
}
export const bridgeCount=()=>roadBridges().length
