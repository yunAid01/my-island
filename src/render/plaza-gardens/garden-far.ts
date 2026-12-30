import type {Joiner} from '../parts/house-kit.ts'
import {daisy,tulip} from '../flowers/flower-models.ts'
import {bugloss,crown,greens,lathe,rocks} from './plants.ts'
import {bed,type Bed} from './room-kit.ts'

// The deeper half of the glasshouse.
export function tulips(k:Joiner,b:Bed){
 bed(k,b,0x6b5138,0xf4e6cc,.26,0xa8987c)
 k.within(b.x,.26,b.z,{},()=>{
  const rows=[0xb06af0,0xff6fa8,0xe8433f,0xff9a3c,0xffd83f,0xfff6ea];for(let j=0;j<6;j++)for(let i=0;i<13;i++){const x=-1.9+i*.317+.1*(j%2),z=-.95+j*.39;if(x>.7&&z<-.1)continue;tulip(k,rows[j]!,x,.42+.04*((i+j)%3),z,1.35);if((i+j)%2)k.ball(0x5fae55,x+.1,.12,z,.05,.16,.03,{rz:.3})}
  // A little windmill; its sails turn on their own.
  lathe(k,0xfff6e4,1.35,0,-.55,[[.5,0],[.42,.7],[.32,1.4],[0,1.4]],8);lathe(k,0xe4573f,1.35,1.36,-.55,[[.42,0],[.36,.14],[.2,.36],[0,.48]],8);k.box(0x5a8fb0,1.35,.28,-.1,.24,.5,.08);k.box(0xcfeaf5,1.35,.95,-.19,.2,.24,.06);lathe(k,0xc98f5a,1.35,.62,-.55,[[.44,0],[.6,.03],[.6,.09],[.42,.1]],8)
 })
}
export function fountain(k:Joiner,b:Bed){
 k.within(b.x,0,b.z,{},()=>{
  lathe(k,0xf7efdc,0,0,0,[[2.3,0],[2.36,.1],[2.22,.2],[2.2,.5],[2.34,.58],[2.34,.7],[2.0,.7],[1.96,.4],[0,.4]],44);lathe(k,0x46bcd4,0,.52,0,[[1.98,0],[0,.02]],36)
  for(let i=0;i<22;i++){const a=i*Math.PI/11;k.ball(i%2?0x8fc3a4:0xf3a0b4,2.24*Math.cos(a),.35,2.24*Math.sin(a),.12,.12,.06,{ry:Math.PI/2-a})}
  // Two bowls like open flowers, a golden sprout on top.
  lathe(k,0xf7efdc,0,.4,0,[[.42,0],[.3,.2],[.2,.55],[.26,.75]],18);for(let i=0;i<10;i++){const a=i*Math.PI/5;k.ball(i%2?0xffc3d4:0xff9fbc,.72*Math.cos(a),1.24,.72*Math.sin(a),.42,.09,.25,{ry:-a,rz:.42})}lathe(k,0x7fd6e6,0,1.24,0,[[.72,0],[0,.02]],24)
  lathe(k,0xf7efdc,0,1.2,0,[[.17,0],[.12,.3],[.16,.52]],14);for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;k.ball(i%2?0xfff0d8:0xffdf8a,.4*Math.cos(a),1.82,.4*Math.sin(a),.25,.07,.16,{ry:-a,rz:.5})}
  k.pole(0xe8b14a,0,2.0,0,.035,.4);for(const s of [-1,1])k.ball(0xf2c65f,s*.16,2.26,0,.2,.08,.1,{rz:s*.65});k.ball(0xffe08a,0,2.36,0,.07,.12,.07)
  // Flower boxes on the rim and lilies in the basin.
  for(let i=0;i<4;i++)k.within(0,0,0,{ry:Math.PI/4+i*Math.PI/2},()=>{k.box(0xb98357,0,.76,2.16,1.25,.16,.3);for(let q=0;q<6;q++){k.ball(greens[q%4]!,-.5+q*.2,.88,2.16,.13,.09,.13);daisy(k,[0xffffff,0xffb3c8,0xffd45c,0xb79af0][(q+i)%4]!,-.5+q*.2,1.0+.04*(q%2),2.22,1.3)}})
 })
}
function pine(k:Joiner,x:number,z:number,s:number,snow=true){
 k.tube(0x7a5238,.07*s,[[x,0,z],[x+.12*s,.5*s,z],[x-.05*s,1*s,z]],7)
 for(const [dx,y,r] of [[.3,.62,.42],[-.32,.9,.38],[.1,1.2,.32]] as const){k.ball(0x3f7f62,x+dx*s,y*s,z,r*s,.13*s,r*.8*s);k.ball(0x4f9672,x+dx*s,(y+.09)*s,z,r*.75*s,.1*s,r*.6*s);if(snow)k.ball(0xfbfeff,x+dx*s,(y+.17)*s,z,r*.55*s,.06*s,r*.42*s)}
}
export function alpine(k:Joiner,b:Bed){
 bed(k,b,0xf4fbff,0xb9c8d6,.34,0x7d8da0)
 k.within(b.x,.34,b.z,{},()=>{
  for(const [x,z,w,h] of [[-1.3,-1.0,.95,1.5],[-.2,-1.25,.8,2.05],[.95,-1.05,1.05,1.35]] as const){k.within(x,0,z,{},()=>k.loft(0x93a3b5,[[0,w,.6],[h*.5,w*.62,.42],[h*.85,w*.26,.2],[h,w*.06,.06]],2.6,(a,y)=>1+.09*Math.sin(a*5+y*3)));k.within(x,h*.52,z,{},()=>k.loft(0xffffff,[[0,w*.66,.46],[h*.16,w*.46,.34],[h*.35,w*.24,.2],[h*.5,w*.03,.04]],2.6,(a)=>1+.12*Math.sin(a*6)))}
  for(let i=0;i<14;i++)k.ball(0xffffff,(k.roll()-.5)*4.2,.03,(k.roll()-.2)*2.2,.4,.13,.3)
  pine(k,-1.75,.35,.85);pine(k,1.8,.1,.95);rocks(k,[[-.6,.5,.26],[.75,.85,.2],[-1.2,1.35,.16]],0x9dabbb)
  // Edelweiss, blue gentians and a small frozen pool.
  for(let i=0;i<11;i++){const x=-1.9+i*.37,z=.75+.35*Math.sin(i*2.1);k.pole(0x7fa88a,x,.16,z,.014,.26);if(i%3){for(let q=0;q<7;q++){const a=q*.898;k.ball(0xfffdf4,x+.09*Math.cos(a),.3,z+.09*Math.sin(a),.07,.018,.03,{ry:-a})}k.ball(0xf0d878,x,.32,z,.045,.03,.045)}else for(let q=0;q<5;q++){const a=q*1.257;k.ball(0x4f6ff0,x+.06*Math.cos(a),.31,z+.06*Math.sin(a),.055,.04,.045)}}
  lathe(k,0xbfeaf7,.35,.08,1.2,[[.62,0],[.6,.03],[0,.035]],18);for(const [x,h] of [[1.55,.42],[1.75,.62],[1.95,.36]] as const)k.cone(0xa9e2f7,x,h/2,1.05,.11,h)
 })
}
export function hydrangeas(k:Joiner,b:Bed){
 bed(k,b,0x5f4a3a,0xc9d6e8,.3,0x7f8ca0)
 k.within(b.x,.3,b.z,{},()=>{
  const head=(c:number,x:number,y:number,z:number,r:number)=>{k.ball(c,x,y,z,r*.86);for(let i=0;i<17;i++){const v=1-(i+.5)/17*1.5,a=i*2.4,q=Math.sqrt(Math.max(0,1-v*v));k.ball(i%3?c:0xffffff,x+r*q*Math.cos(a),y+r*v,z+r*q*Math.sin(a),r*.3,r*.24,r*.3)}}
  const hue=[0x6f8ff0,0x9a7ae8,0xf08fc4,0xf7f4ff,0x5fb8ee,0xd48fe8]
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const x=-1.7+i*.85+(j%2?.2:-.1),z=-1.1+j*.95,y=.95-.27*j;for(let q=0;q<3;q++)k.ball(greens[(i+q)%3]!,x+.2*Math.cos(q*2.1),y*.55,z+.2*Math.sin(q*2.1),.32,y*.5,.3);head(hue[(i*2+j*3)%6]!,x,y,z,.33);if(i%2)head(hue[(i+j+2)%6]!,x+.32,y-.2,z+.22,.22)}
  // A parasol left leaning by whoever came in the rain.
  k.within(1.85,0,1.2,{rz:-.35},()=>{k.pole(0x8a5c40,0,.65,0,.025,1.3);lathe(k,0xffd45c,0,1.05,0,[[.62,0],[.45,.2],[.2,.33],[0,.37]],10);for(let i=0;i<5;i++)k.ball(0xffffff,.4*Math.cos(i*1.26),1.26,.4*Math.sin(i*1.26),.06,.03,.06)})
 })
}
export function mapleGarden(k:Joiner,b:Bed){
 bed(k,b,0xf0e6d0,0x9aa39f,.24,0x6b7370)
 k.within(b.x,.27,b.z,{},()=>{
  // Raked sand, a koi stream, a red bridge, two maples.
  for(let j=0;j<6;j++)k.tube(0xdccfb4,.018,Array.from({length:9},(_,i)=>[-1.9+i*.23,.045,.35+j*.14+.05*Math.sin(i*1.4)] as const),4)
  k.tube(0x4fbfd2,.32,[[.55,-.24,-1.2],[.75,-.24,-.4],[.6,-.24,.3],[.95,-.24,1.2]],10);for(const [x,z,c] of [[.7,-.55,0xf2703c],[.68,.15,0xffffff],[.82,.75,0xf2a03c]] as const){k.ball(c,x,.1,z,.07,.04,.15);k.ball(0xe4473f,x,.12,z-.03,.045,.03,.05)}
  for(let i=0;i<9;i++){const t=(i-4)/4,y=.42-.22*t*t;k.box(0xd9483a,.7+t*.72,y,.42,.17,.06,.52,{rz:-t*.5});if(i%2===0)for(const e of [-1,1]){k.pole(0xc23a30,.7+t*.72,y+.2,.42+e*.25,.025,.36);}}for(const e of [-1,1])k.tube(0xc23a30,.028,Array.from({length:7},(_,i)=>{const t=(i-3)/3;return [.7+t*.72,.8-.22*t*t,.42+e*.25] as const}),5)
  const maple=(x:number,z:number,s:number,colors:readonly number[])=>{k.tube(0x6b4436,.075*s,[[x,0,z],[x+.1*s,.5*s,z],[x-.04*s,1.05*s,z]],7);for(const q of [-1,1])k.tube(0x6b4436,.04*s,[[x+.05*s,.6*s,z],[x+q*.35*s,1.0*s,z],[x+q*.5*s,1.25*s,z]],5);for(let i=0;i<19;i++){const a=i*2.4,r=.62*s*Math.sqrt((i+.5)/19);k.ball(colors[i%colors.length]!,x+r*Math.cos(a),(1.32+.2*Math.sin(i*2)-.25*(r/s))*s,z+r*.75*Math.sin(a),.24*s,.12*s,.22*s)}}
  maple(-1.3,-.55,1.25,[0xe8433f,0xf0703c,0xc93040]);maple(1.55,-.6,1,[0xffb03c,0xf0803c,0xffd45c])
  for(let i=0;i<16;i++)k.ball([0xe8433f,0xffb03c,0xf0703c][i%3]!,(k.roll()-.5)*3.8,.06,(k.roll()-.4)*2,.05,.012,.04,{ry:i})
  rocks(k,[[-.35,.0,.24],[-1.7,.25,.18],[-.1,-.8,.3]],0x8f9a94);for(let i=0;i<5;i++)k.pole(0x9fbf5c,-1.85+.1*i,.6,-1.1+.05*(i%2),.03,1.2);for(let i=0;i<8;i++)bugloss(k,0x6fae62,-1.95+.13*i,.0,-1.15,.5)
  crown(k,greens,1.75,.02,.95,7,.4,.07,.8,.35)
 })
}
