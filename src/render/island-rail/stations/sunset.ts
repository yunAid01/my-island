import * as T from 'three'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {brass,cream,cut,darkOak,disc,hoop,iron,oak,turned} from '../parts.ts'
import {platform,type Look} from './platform.ts'

// 노을멍역: a beach veranda that looks over the line to the sea, with rockers
// for doing nothing at all and a tiled roof in the colours of the last light.
const look:Look={deck:0xc99b68,edge:0xf0dfc0,post:0x7a4a5a,cap:0xe8804f,sign:['#fff3dc','#e0784a','#7a3f56']}
const evening=[0x7b4a72,0xa4557a,0xcf6472,0xe87f5a,0xf29f52,0xf7c069]
function rocker(k:Joiner,x:number,z:number,cloth:number,ry:number){
 k.within(x,0,z,{ry},()=>{
  for(const s of [-1,1]){
   k.tube(darkOak,.032,[[s*.3,.12,-.5],[s*.3,.045,-.2],[s*.3,.045,.15],[s*.3,.11,.48]],6)
   for(const [px,top] of [[-.24,.98],[.26,.62]] as const)k.box(oak,s*.3,top/2+.03,px,.05,top-.04,.05,{rx:px<0?-.13:.04})
   k.box(oak,s*.32,.63,.02,.09,.04,.58)
  }
  k.box(oak,0,.36,.02,.6,.05,.52);k.box(cloth,0,.41,.02,.54,.08,.48);k.box(cloth,0,.74,-.25,.52,.56,.09,{rx:-.13});k.box(oak,0,1.06,-.31,.66,.1,.06,{rx:-.13})
 })
}
export const sunsetStation=()=>platform(211,'노을멍역','아무것도 안 해도 되는 역',11,look,-3.75,({k,glow})=>{
 const line=slope(2.15,1.35,6,.3),z=-3,half=2.75
 k.within(1.35,0,z,{},()=>{
  // Back wall of silver boards with the great round window in the middle.
  const wall=new T.Shape();wall.moveTo(-half+.15,0);wall.lineTo(half-.15,0);wall.lineTo(half-.15,2.35);wall.lineTo(-half+.15,2.35);wall.closePath()
  const eye=new T.Path();eye.absarc(0,1.38,.8,0,Math.PI*2,true);wall.holes.push(eye);cut(k,0xe9d3ae,wall,-1.55,.12)
  for(let i=0;i<12;i++){const x=(i-5.5)*.44,r=Math.abs(x)<.8?Math.sqrt(.64-x*x)+.04:0;for(const f of [-1,1])if(!r)f>0&&k.box(i%2?0xd9bd92:0xe6cda4,x,1.17,-1.41,.42,2.3,.03,undefined,.06);else k.box(i%2?0xd9bd92:0xe6cda4,x,f>0?(1.38+r+2.34)/2:(1.38-r)/2,-1.41,.42,f>0?.96-r:1.38-r,.03,undefined,.06)}
  hoop(k,oak,0,1.38,-1.4,.84,.075)
  // Sun, bands of cloud and sea, pieced together like a stained window.
  for(let i=0;i<5;i++)k.box(darkOak,0,.86+i*.24,-1.47,Math.sqrt(Math.max(.05,.64-(-.52+i*.24)**2))*2,.03,.05)
  glow.add(new T.CircleGeometry(.79,32),1.35,1.38,z-1.5);glow.add(new T.CircleGeometry(.79,32),1.35,1.38,z-1.51,Math.PI);disc(k,0xf2803f,0,1.36,-1.505,.36,.05)
  hoop(k,oak,0,1.38,-1.56,.84,.075);for(let i=0;i<5;i++)k.box(darkOak,0,.86+i*.24,-1.54,Math.sqrt(Math.max(.05,.64-(-.52+i*.24)**2))*2,.03,.05)
  for(const y of [.32,2.2])k.box(oak,0,y,-1.58,half*2-.3,.12,.07);for(const s of [-1,1])for(let i=0;i<4;i++)k.box(0xd9bd92,s*(1.15+i*.4),1.26,-1.57,.035,1.8,.03)
  for(const [x,y,w] of [[-.32,1.62,.6],[.3,1.12,.7],[-.2,.98,.66]] as const)k.box(y>1.5?0xf7d9a8:0x5f7fa0,x*.8,y,-1.475,w,.055,.02)
  // Veranda posts with curved braces, set on stone shoes.
  for(const x of [-half+.2,-.95,.95,half-.2])for(const pz of [1.45,-1.4]){
   if(pz<0&&Math.abs(x)<1)continue
   k.box(cream,x,.09,pz,.26,.18,.26);k.box(oak,x,1.22,pz,.14,2.3,.14)
   if(pz>0)for(const s of [-1,1])if(Math.abs(x+s*.4)<half)k.tube(oak,.035,[[x,1.72,pz],[x+s*.12,2.05,pz],[x+s*.42,2.26,pz]],5)
  }
  for(const pz of [1.45,-1.45])k.box(darkOak,0,2.36,pz,half*2+.1,.15,.17);for(const s of [-1,1])k.box(darkOak,s*(half-.2),2.36,0,.15,.15,3)
  // Each course of tiles is a step later in the evening.
  for(const ry of [0,Math.PI])k.within(0,2.36,0,{ry},()=>{for(let j=5;j>=0;j--)k.row('round',[evening[j]!,evening[Math.min(5,j+1)]!,evening[j]!],line,j,half+.35,.32)})
  k.within(0,2.36,0,{ry:Math.PI/2},()=>{const s=new T.Shape();line.forEach(([r,h],i)=>i?s.lineTo(r-.06,h-.06):s.moveTo(0,h-.06));[...line].reverse().forEach(([r,h])=>s.lineTo(-Math.max(0,r-.06),h-.06));const g=new T.ExtrudeGeometry(s,{depth:half*2+.2,bevelEnabled:false});k.put(g,0xf0dcb8,0,0,-half-.1,undefined,.01,(_,n)=>n.y>.2?.5:1);g.dispose()})
  for(let i=0;i<11;i++)k.box(evening[0]!,(i-5)*.565,3.76,0,.58,.13,.24,undefined,.06)
  for(const s of [-1,1]){turned(k,brass,s*(half+.3),3.8,0,[[.09,0],[.05,.08],[.1,.18],[.03,.3],[0,.42]],12);for(const f of [-1,1])for(let j=0;j<6;j++){const [r0,y0]=line[j]!,[r1,y1]=line[j+1]!;k.box(cream,s*(half+.33),2.33+(y0+y1)/2,f*(r0+r1)/2,.07,.14,Math.hypot(r1-r0,y1-y0)+.05,{rx:Math.atan2(y0-y1,r1-r0)*f})}}
  rocker(k,-1.45,.2,0xe8804f,.12);rocker(k,-.45,.32,0x4f8f98,-.06);rocker(k,1.55,.2,0xb05a78,-.18)
  // A barrel table with two warm cups between the chairs.
  k.barrel(0xa87449,iron,.55,.42,.5);for(const s of [-1,1]){turned(k,s>0?cream:0xf2a65a,.55+s*.08,.5,.42+s*.05,[[.045,0],[.055,.09],[.045,.09],[.04,.02],[0,.02]],10);hoop(k,cream,.55+s*.15,.545,.42+s*.05,.026,.01)}
  // Glass floats and shells hung in a net under the eaves.
  for(let i=0;i<13;i++){const x=(i-6)*.4,y=2.22-.16*Math.sin((i/12)*Math.PI*3)**2;k.pole(0xe4cd9c,x,y+.1,1.56,.008,.22);k.ball([0x7fc4bd,0xf2b38a,0xfbf0d9][i%3]!,x,y-.04,1.56,i%3===2?.05:.075)}
  for(const x of [-1.9,0,1.9]){k.pole(iron,x,2.2,0,.012,.3);k.cone(0xe8804f,x,2.07,0,.2,.14);glow.add(new T.SphereGeometry(.085,12,8),x+1.35,1.98,z)}
 })
 // A brass spyglass for watching the last boat home.
 k.within(-1.95,0,-3.7,{ry:.35},()=>{for(let i=0;i<3;i++){const a=i*2.09;k.tube(darkOak,.028,[[0,1.12,0],[Math.sin(a)*.34,0,Math.cos(a)*.34]],5)};k.within(0,1.22,0,{rx:Math.PI/2-.22},()=>{turned(k,brass,0,0,0,[[.055,-.42],[.055,0],[.075,.02],[.075,.42],[.1,.44],[.1,.5],[0,.5]],14);for(const y of [0,.42])hoop(k,darkOak,0,y,0,.078,.012,{rx:Math.PI/2})})})
 k.pot(0xb7654a,0x6c9a58,0xf29f52,-5,-3.9,1.5);k.pot(0x4f8f98,0x7aa65f,0xf7d07a,-4.35,-4.25,1.2)
})
