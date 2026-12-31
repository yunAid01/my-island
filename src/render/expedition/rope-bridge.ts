import * as T from 'three'
import {spanFor} from '../../world/land/scale.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {deck} from '../../world/fair/deck.ts'
import {mason,type Mason,type P3,PI,sin,sides} from '../sky/landmarks/mason.ts'
import {blossom,rosette,vine} from '../sky/landmarks/greenery.ts'

// The long rope bridge of 아마존섬. Two log gates on stone footings hold the
// cables; every hanger runs from a cable to the beam under the boards. The floor
// is `deck` itself, so walkers stand where they always did.
const boards=[0xb98352,0xa87246,0xc79463,0x9a6a42],log=0x8a5b38,dark=0x5f4029,rope=0xd9b979,stone=[0xb7b38f,0xa9a986,0xc9c3a0]
const half=1.62,rail=1.7,gold=0xf0b741,jade=0x3fae8b
export function ropeBridge(parent:T.Object3D,seed:number){
 const w=2.84*spanFor('amazon'),root=new T.Group(),level=(x:number)=>deck('amazon',seed,Math.max(-w,Math.min(w,x)),0)??0
 root.name='rope-bridge';root.scale.set(1/span,1/rise,1/span);parent.add(root)
 const mid=level(0)+1.12,cable=(x:number,s:number)=>{const u=Math.abs(x)/w,end=level(Math.sign(x)*w)+3.05;return [x,mid+(end-mid)*u*u,s*(rail+.12*u*u)] as P3}
 const k=mason(41),posts=mason(42)
 floor(k,w,level);ropes(k,w,level,cable)
 for(const e of sides)gate(posts,e,w,level(e*w))
 const swing=new T.Group();root.add(swing)
 k.finish(swing,'rope-bridge-deck',{cap:0x86a94e,grain:.5});posts.finish(root,'rope-bridge-gates',{cap:0x7fb548,grain:.5})
 return (t:number)=>{swing.rotation.x=.008*sin(t*1.73);swing.position.z=.03*sin(t*1.73)}
}
function floor(k:Mason,w:number,level:(x:number)=>number){
 const n=Math.round(w*2/.56),step=w*2/n
 for(let i=0;i<n;i++){
  const x=(i+.5)*step-w,tilt=Math.atan2(level(x+.2)-level(x-.2),.4),worn=k.roll()
  // Hand-split boards: no two the same length, a few a little askew.
  k.as({cap:worn>.8?.62:.2},()=>k.block(k.pick(boards),x,level(x)-.13,(k.roll()-.5)*.1,step-.05-.03*worn,.13,half*2+.24*k.roll(),{rz:tilt,ry:(k.roll()-.5)*.035},.035))
  for(const s of sides)if(i%2===0)k.sweep(rope,[[x-.09,level(x)+.02,s*1.4],[x,level(x)+.045,s*1.4],[x+.09,level(x)+.02,s*1.4]],()=>.035,2,4)
 }
 const m=Math.round(w*1.1)
 for(const s of sides)k.sweep(dark,Array.from({length:m+1},(_,i):P3=>{const x=(i/m*2-1)*w;return [x,level(x)-.24,s*1.42]}),()=>.12,m*2,6)
}
function ropes(k:Mason,w:number,level:(x:number)=>number,cable:(x:number,s:number)=>P3){
 const m=24,n=Math.round(w*2/1.45)
 for(const s of sides){
  k.sweep(rope,Array.from({length:m+1},(_,i)=>cable((i/m*2-1)*w,s)),()=>.075,m*2,6)
  k.sweep(rope,Array.from({length:m+1},(_,i):P3=>{const x=(i/m*2-1)*w;return [x,level(x)+.56,s*rail]}),()=>.04,m*2,5)
  for(let i=1;i<n;i++){
   const x=i/n*2*w-w,[,y,z]=cable(x,s),low=level(x)-.22
   k.sweep(rope,[[x,y,z],[x,(y+low)/2,s*rail],[x,low,s*1.5]],()=>.032,3,4)
   k.orb(rope,x,y,z,[.09,.12,.12],6);k.orb(rope,x,level(x)+.56,s*rail,.075,6)
  }
  // Something green has found the ropes near both banks.
  for(const e of sides)for(const [d,l] of [[2.2,1.1],[3.6,.8]] as const){const [x,y,z]=cable(e*(w-d),s);vine(k,0x4c6b35,[0x4f9f3f,0x6cbf4b],[[x,y+.05,z],[x+.12,y-.1,z+s*.1],[x+.05,y-l*.5,z+s*.12],[x+.12,y-l,z+s*.1]],5,.17)}
 }
}
function gate(k:Mason,e:number,w:number,y:number){
 k.within(e*(w+.12),y,0,{ry:e*PI/2},()=>{
  for(const s of sides){
   const x=s*1.95
   // Footing, leaning log, and a second log behind that takes the pull.
   k.as({cap:.8},()=>{k.block(stone[0]!,x,-1.5,0,1.05,1.62,1.05,{ry:.1*s},.1);k.block(stone[1]!,x+s*.05,.1,0,.8,.24,.8,{ry:-.12},.08)})
   k.sweep(log,[[x,.2,.02],[x-.02*s,1.7,0],[x-.08*s,3.45,-.03]],u=>.21-.03*u,6,9)
   k.sweep(dark,[[x+.1*s,-.2,1.35],[x,1.5,.6],[x-.05*s,2.75,.08]],u=>.12-.02*u,5,7)
   k.orb(0xd8b07c,x-.08*s,3.45,-.03,[.185,.05,.185],9)
   for(const [h,r] of [[2.78,.23],[2.88,.23],[2.98,.225]] as const)k.ring(rope,x-.06*s,h,-.01,r,.045,{rx:PI/2},12)
   k.as({gloss:.7},()=>k.ring(gold,x-.02*s,.62,.02,.215,.04,{rx:PI/2},14))
   // Rope tails down to a peg, and a lamp on a short bracket.
   k.sweep(dark,[[x-.05*s,2.35,-.1],[x-.05*s,2.42,-.42],[x-.05*s,2.36,-.62]],()=>.045,5,5)
   k.sweep(dark,[[x-.05*s,2.36,-.6],[x-.05*s,2.12,-.6]],()=>.016,1,4)
   k.lathe(dark,x-.05*s,2.02,-.6,[[0,.16],[.17,.05],[.19,0],[0,0]],8)
   k.as({glow:1,gloss:.5},()=>k.lathe(0xffd98a,x-.05*s,1.7,-.6,[[0,0],[.1,.02],[.145,.16],[.12,.32],[0,.32]],9))
   k.lathe(dark,x-.05*s,1.62,-.6,[[0,0],[.12,.02],[.13,.09],[0,.1]],8)
   rosette(k,[0x3f8f3a,0x5fae44,0x2f7a3c],x+s*.62,-.1,-.35,{count:6,long:.95,wide:.13,droop:.55,lift:.7,steps:3})
  }
  // The cross log, lashed on, with a carved board that hangs from it.
  k.sweep(log,[[-2.45,3.02,-.04],[0,3.1,-.06],[2.45,3.02,-.04]],()=>.15,8,9)
  for(const s of sides)k.orb(0xd8b07c,s*2.45,3.02,-.04,[.04,.135,.135],8)
  for(const s of sides)k.sweep(rope,[[s*.62,3.1,-.24],[s*.62,2.72,-.24]],()=>.03,2,4)
  k.as({cap:.3},()=>k.panel(0xc79463,0,2.42,-.24,.13,[[-.95,-.3],[-1.05,0],[-.95,.32],[.95,.32],[1.05,0],[.95,-.3]],{},.035))
  k.as({gloss:.6},()=>{for(let i=-1;i<=1;i++)k.sweep(jade,[[-.6+i*.0,2.42+i*.15,-.33],[-.3,2.5+i*.15,-.33],[0,2.42+i*.15,-.33],[.3,2.5+i*.15,-.33],[.6,2.42+i*.15,-.33]],()=>.032,12,4)})
  vine(k,0x4c6b35,[0x4f9f3f,0x6cbf4b,0x3a8a3c],[[1.2,3.24,-.1],[1.5,3.2,-.3],[1.62,2.8,-.33],[1.55,2.2,-.3]],8,.2)
  vine(k,0x4c6b35,[0x4f9f3f,0x6cbf4b,0x3a8a3c],[[-1.35,3.24,-.1],[-1.5,3.2,-.28],[-1.45,2.75,-.3]],5,.2)
  blossom(k,0xff8fb4,0xfff0b0,1.3,3.28,-.2,.17,PI,.9);blossom(k,0xffd35e,0xfff6d0,-1.25,3.27,-.2,.14,PI,.9)
 })
}
