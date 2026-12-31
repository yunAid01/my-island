import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {archY,crossings,type Crossing} from '../../world/homestead/lighthouse.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {lamps} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {poolMaterial} from '../sky/nightfall.ts'
import {duskLevel} from '../parts/window-glow.ts'
import {group} from '../pets/toys.ts'
import {bridgeBody,bridgeArchTrim,bridgeStoneMaterial} from './bridge-masonry.ts'
import {rocks} from './rocks.ts'

// Two stone bridges on tall arches walk out over the water to the light, by way
// of a small rock. Each is built along x and then turned the way it runs.
const warm=0xd9c9ad,deep=0xbfae95,cap=0xfff6e4,red=0xd8332f,iron=0x4c5a66,brass=0xeab54c,L=highlandLevel
const glow=poolMaterial(0xffc46b,0)
type Way={b:Crossing,y:(x:number)=>number,tilt:(x:number)=>number}
function arches(k:Joiner,{b}:Way){
 const wide=b.half+.42,bay=b.long/b.bays
 bridgeArchTrim(k,b)
 // Cutwaters part the waves in front of every pier.
 for(let i=1;i<b.bays;i++){const x=i*bay;for(const s of [-1,1]){const w=s*wide
  k.pole(deep,x,-2.6,w,1.027,7.4)
  // Circular stone courses wrap the cutwater rather than leaving a bare tube.
  for(let c=0;c<12;c++){
   const h=-6.3+(c+.5)*7.4/12,color=h< -2.2?[0x8f9287,0xa2a092][c%2]!:h<-.9?deep:[warm,0xd2c1a6,0xe0d1b6][c%3]!
   k.pole(color,x,h,w,1.05,7.4/12-.024,undefined,.045)
  }
  // A low weathered cap of two courses sheds the spray.
  k.pole(warm,x,1.2,w,1.13,.22,undefined,.06);k.ball(deep,x,1.28,w,1.02,.42,1.02);k.pole(deep,x,-1.5,w,1.25,.5)}}
}
function walk(k:Joiner,{b,y,tilt}:Way){
 const {half,long}=b,n=Math.round(long*2),run=long/n
 for(let i=0;i<n;i++){const x=(i+.5)*run,rz=tilt(x);for(let j=0;j<4;j++)k.box([0xdccdb2,0xe8dcc5,0xd1c0a3,0xe2d3b8][(i*3+j*5)%4]!,x,y(x)-.12,(j-1.5)*half/2+(i%2?.1:-.1),run-.04,.24,half/2-.04,{rz},.03)}
 const caps=Math.round(long/1.5),posts=Math.round(long/.75)
 for(const s of [-1,1]){
  const w=s*(half+.26),line=(lift:number):[number,number,number][]=>Array.from({length:caps+1},(_,i)=>{const x=long*i/caps;return [x,y(x)+lift,w]})
  for(let i=0;i<caps;i++){const x=(i+.5)*long/caps;k.box(cap,x,y(x)+.08,w,long/caps+.03,.5,.42,{rz:tilt(x)},.03)}
  k.tube(red,.075,line(1.08),8);k.tube(cap,.035,line(.68),5)
  for(let i=0;i<=posts;i++){const x=long*i/posts;k.pole(cap,x,y(x)+.68,w,.035,.8)}
 }
}
// Flower boxes hang outside the rail, and a rose arch stands at either end.
function flowers(k:Joiner,{b,y}:Way){
 const {half,long}=b,petals=[0xff8fab,0xfff4ea,0xffb3c4,0xf2607a,0xffd9a0],n=Math.round(long/7.5)
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const x=(i+.5)*long/n,h=y(x)+.28,w=s*(half+.66)
  k.box(0xb9814f,x,h,w,1.9,.34,.36,undefined,.06)
  for(let j=0;j<13;j++){const u=x+(j/12-.5)*1.8,drop=.5*Math.abs(Math.sin(j*2.7+i));k.ball(j%2?0x5a9e50:0x78b45f,u,h+.2-drop*.4,w+s*.12,.19,.17+drop*.45,.17);k.ball(petals[(j+i)%5]!,u,h+.34-drop*.7*(j%2),w+s*(.18+.08*(j%2)),.13,.12,.13);if(j%3===0)k.ball(petals[(j+i+2)%5]!,u+.06,h-drop*.75,w+s*.26,.1)}
 }
 for(const x of [.4,long-.4]){const h=y(x),w=half+.26
  for(const s of [-1,1])k.pole(cap,x,h+1.7,s*w,.09,2.4)
  for(let i=0;i<46;i++){const t=i/45*Math.PI,v=w*Math.cos(t),u=h+2.6+1.35*Math.sin(t),e=Math.sin(i*7.3);k.ball(i%2?0x4f9150:0x76b35e,x+.12*e,u,v,.3,.27,.27);k.ball(petals[i%5]!,x+(i%2?.27:-.27),u+.13*e,v+.1*Math.cos(i*5),.17,.16,.17);if(i%4===0)k.ball(petals[(i+1)%5]!,x,u+.27,v,.15)}}
}
function lights(root:T.Group,k:Joiner,{b,y}:Way){
 const {half,long}=b,n=Math.round(long/6.6),spots:[number,number,number][]=[],bulbs:[number,number,number][]=[]
 for(let i=0;i<=n;i++)for(const s of [-1,1]){const x=long*i/n,w=s*(half+.26),h=y(x)
  k.box(cap,x,h+.55,w,.62,1.2,.62,undefined,.05);k.box(red,x,h+1.2,w,.74,.14,.74,undefined,.04)
  if((i+(s>0?1:0))%2){k.pole(iron,x,h+2,w,.05,1.6);k.cone(0x33505e,x,h+3.1,w,.24,.22);spots.push([x,h+2.86,w])}else k.ball(brass,x,h+1.44,w,.2)}
 lamps(root,0xffe6ae,spots,.2,.5,2.8)
 // Warm bulbs swing from lamp to lamp, crossing over the walk.
 for(let i=0;i<n;i++){
  const x=long*i/n,x2=long*(i+1)/n,a=(i+1)%2?1:-1,line:[number,number,number][]=[]
  for(let j=0;j<=16;j++){const t=j/16;line.push([x+(x2-x)*t,y(x)+(y(x2)-y(x))*t+2.8-3*t*(1-t)*.95,a*(half+.26)*(1-2*t)])}
  k.tube(iron,.016,line,4);for(let j=1;j<16;j++){const [u,h,w]=line[j]!;bulbs.push([u,h-.09,w])}
 }
 lamps(root,0xffd489,bulbs,.085,.6,3)
 // Pools of light on the stones below each lamp.
 const form=new T.PlaneGeometry(4.6,4.6).rotateX(-Math.PI/2)
 for(const [x,,w] of spots){const pool=new T.Mesh(form,glow);pool.position.set(x,y(x)+.06,w+(w>0?-1.1:1.1));pool.scale.z=.62;pool.onBeforeRender=()=>{glow.opacity=.55*duskLevel.value};root.add(pool)}
}
export function seaBridge(home:T.Object3D){
 const root=group(home as T.Group),stone=bridgeStoneMaterial();root.name='sea-bridge';root.scale.set(1/span,1/rise,1/span)
 crossings.forEach((b,i)=>{
  const at=group(root),stones=joiner(977+i),rails=joiner(983+i),y=(x:number)=>L+archY(b,x),way:Way={b,y,tilt:x=>Math.atan2(y(x+.2)-y(x-.2),.4)}
  at.position.set(b.x,0,b.z);at.rotation.y=Math.atan2(-b.uz,b.ux)
  bridgeBody(at,b,stone);arches(stones,way);walk(rails,way);flowers(rails,way);lights(at,rails,way)
  at.add(stones.bake('bridge-masonry-trim'),rails.bake('bridge-rails'))
 })
 rocks(root)
 return root
}
