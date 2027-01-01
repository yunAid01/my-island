import * as T from 'three'
import {railJoiner,hoop,turned,panes} from '../../island-rail/parts.ts'
import {vikingShape} from '../../../world/build/rides-more.ts'
import {moving} from './moving.ts'
import {strut} from './tower.ts'

const white=0xfff6e6,coral=0xe76a56,oak=0xb47a4b,pale=0xd9a56e,dark=0x7c523a,gold=0xf0b94a,steel=0x66727c,blue=0x5f93b8
const {axle,arm,seat,end}=vikingShape
type Row=readonly [u:number,half:number,keel:number,rim:number]
// The hull in slices from stern to bow, in the ship's frame with its deck at 0.
const slices:readonly Row[]=[[-2.5,.06,.95,1.5],[-2.2,.42,.38,1.02],[-1.7,.82,-.05,.74],[-.9,1.02,-.28,.6],[0,1.08,-.34,.56],[.9,1.02,-.28,.6],[1.7,.82,-.05,.74],[2.2,.42,.38,1.02],[2.5,.06,.95,1.5]]
export function vikingModel(){
 const k=railJoiner(1221),root=new T.Group(),glow=panes(),z=1.44
 k.box(0xd8cbb4,0,-.17,0,6.9,.52,3.2);k.box(pale,0,.1,0,6.7,.06,3);for(let i=0;i<17;i++)k.box(i%2?0xd9a56e:0xe2b27c,-3.15+i*.394,.14,0,.37,.05,2.96,undefined,.04)
 for(const s of [-1,1]){
  for(const u of [-1,1]){strut(k,white,[u*2.35,.15,s*z],[u*.1,axle,s*z],.24);k.box(coral,u*2.35,.26,s*z,.62,.24,.34)}
  strut(k,coral,[-1.36,2.1,s*z],[1.36,2.1,s*z],.14);turned(k,gold,0,axle,s*z,[[0,-.14],[.34,-.14],[.34,.08],[.22,.17],[0,.17]],20,{rx:s*Math.PI/2})
  for(let i=0;i<5;i++)for(const u of [-1,1]){const p=.18+i*.17;glow.box(u*(2.35-2.25*p),.15+(axle-.15)*p,s*(z+.14),.12,.12,.05)}
 }
 k.pole(steel,0,axle,0,.12,z*2,{rx:Math.PI/2})
 root.add(k.bake('isle-work-viking',true));glow.light(root,0xffd98a,.3,1.7)
 root.add(moving('boat',0,boat()));return root
}
function boat(){
 const b=railJoiner(1223),d=-arm
 b.within(0,d,0,{},()=>{
  hull(b)
  for(const s of [-1,1]){b.box(0xe7b07a,s*end,seat-.05,0,.5,.1,1.7);b.box(coral,s*(end+.3),seat+.3,0,.09,.62,1.62);b.box(gold,s*(end+.3),seat+.63,0,.13,.07,1.68);b.box(oak,s*end,seat/2-.06,0,.42,seat-.1,1.5);b.pole(gold,s*(end-.52),seat+.3,0,.035,1.9,{rx:Math.PI/2})}
  b.box(pale,0,.0,0,3,.07,1.66)
  // Round shields along both sides.
  for(const s of [-1,1])for(let i=0;i<5;i++){const u=-1.3+i*.65,w=half(u);b.within(u,.34,s*(w+.05),{ry:s>0?0:Math.PI},()=>{const c=[coral,gold,blue][i%3]!;turned(b,c,0,0,0,[[0,-.03],[.25,-.03],[.25,.03],[.1,.07],[0,.07]],14,{rx:Math.PI/2});hoop(b,white,0,0,.03,.24,.025);b.ball(white,0,0,.08,.06)})}
  dragon(b)
  // The tail curls over the stern.
  b.tube(oak,.11,[[-2.35,1.1,0],[-2.72,1.7,0],[-2.7,2.25,0],[-2.38,2.42,0],[-2.2,2.18,0]],8);b.ball(gold,-2.2,2.14,0,.13)
 })
 // Two hangers each side carry the ship from its axle.
 for(const s of [-1,1])for(const u of [-1,1])strut(b,white,[u*1.5,d+.62,s*(half(1.5)+.02)],[0,0,s*1.06],.1)
 for(const s of [-1,1])turned(b,coral,0,0,s*1.06,[[0,-.08],[.26,-.08],[.26,.08],[0,.08]],18,{rx:Math.PI/2})
 return b.bake('isle-viking-boat',true)
}
const at=(u:number)=>{let i=0;while(i<slices.length-2&&slices[i+1]![0]<u)i++;const a=slices[i]!,b=slices[i+1]!,f=(u-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]!-v)*f) as unknown as Row}
const half=(u:number)=>at(u)[1]
type Kit=ReturnType<typeof railJoiner>
function hull(b:Kit){
 const n=40,m=10,rows=Array.from({length:n+1},(_,i)=>at(-2.5+5*i/n))
 for(const inside of [false,true]){
  const pos:number[]=[],rgb:number[]=[],idx:number[]=[],c=new T.Color()
  rows.forEach(([u,w,keel,rim])=>{for(let j=0;j<=m;j++){
   const a=(j/m-.5)*Math.PI,q=inside?.93:1,bowl=Math.cos(a)**.7
   pos.push(u*(inside?.98:1),rim-(rim-keel)*bowl*q,w*Math.sin(a)*q)
   // Planks run the length of the ship, the top one painted.
   const strip=Math.min(j,m-j);c.setHex(inside?pale:strip===0?coral:strip%2?oak:0xa56c40);if(inside)c.multiplyScalar(.86);rgb.push(c.r,c.g,c.b)
  }})
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=i*(m+1)+j,q=p+m+1;idx.push(...inside?[p,q,p+1,q,q+1,p+1]:[p,p+1,q,q,p+1,q+1])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();b.paintOwn(g,rgb);g.dispose()
 }
 for(const s of [-1,1])b.tube(gold,.05,Array.from({length:17},(_,i)=>{const [u,w,,rim]=at(-2.45+4.9*i/16);return [u,rim,s*w] as const}),6)
}
function dragon(b:Kit){
 b.tube(oak,.17,[[2.3,1.0,0],[2.72,1.6,0],[2.72,2.15,0],[2.95,2.5,0]],9)
 b.ball(0x5fa58c,3.06,2.62,0,.34,.28,.27);b.ball(0x5fa58c,3.36,2.54,0,.26,.18,.21);b.ball(white,3.3,2.44,0,.22,.08,.17);b.cone(coral,2.78,2.98,0,.09,.3,{rz:.5})
 for(const s of [-1,1]){b.ball(white,3.16,2.78,s*.17,.1);b.ball(0x3c3a42,3.22,2.8,s*.21,.055);b.cone(gold,2.94,2.98,s*.16,.06,.3,{rz:.35,rx:s*.3});b.ball(0x3c3a42,3.58,2.62,s*.08,.028)}
 for(let i=0;i<4;i++)b.cone(coral,2.5+.07*i,1.55+i*.27,0,.08,.24,{rz:1.1-.12*i})
}
