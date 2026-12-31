import type * as T from 'three'
import {climb,tower} from '../../world/homestead/lighthouse.ts'
import {archWindow,lathe,warm} from '../grand-station/kit.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {lighthouseShaft} from './lighthouse-masonry.ts'

// The broad lower tower: red and cream bands of dressed stone, a wide turn of
// steps round it and the gallery on its head, from which the upper tower rises.
const white=0xfffaf0,stone=0xe6dcc8,pale=0xd9cdb6,brass=0xeab54c,navy=0x33475c,trim=0xe3c793,B=tower.base
const wide=(y:number)=>7.12-.42*y/B,middle=(tower.foot+tower.broad)/2,rail=tower.broad+.18
type Spot=[number,number,number]
const ring=(a:number,r:number):[number,number]=>[r*Math.sin(a),r*Math.cos(a)]
export function footBody(k:Joiner,g:T.Group){
 const red=(level:number)=>Math.floor(level/6)%2===0
 lighthouseShaft(k,{foot:wide(0),top:wide(B),tall:B,levels:24,around:40,tone:j=>red(j)?0xd34437:0xf6ead6,joint:j=>red(j)?0xb3483d:0xd6c7ab})
 lathe(k,stone,0,-.12,0,[[wide(0),0],[wide(0)+.2,0],[wide(0)+.2,.5],[wide(0)+.04,.62]],64)
 // Corbels carry the gallery.
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2,[x,z]=ring(a,wide(B)+.12);k.box(stone,x,B-.86,z,.52,.62,.5,{ry:a,rx:-.12});k.box(white,x,B-.5,z,.62,.2,.64,{ry:a})}
 lathe(k,white,0,B-.42,0,[[wide(B)-.1,0],[7.3,0],[7.42,.08],[7.42,.34],[7.36,.4],[0,.4]],72)
 for(let i=0;i<64;i++){const a=(i+.5)/64*Math.PI*2,[x,z]=ring(a,6.62);k.box([stone,pale,0xefe5d0][i*5%3]!,x,B-.02,z,.6,.05,1.3,{ry:a},.05)}
 // The door at the foot, under roses.
 const door=wide(1.2)
 k.within(0,0,0,{ry:.12},()=>{
  k.box(white,0,1.2,door-.02,1.75,2.7,.3,undefined,.05);k.box(0x8a4f2e,0,1.12,door+.08,1.32,2.32,.2);for(const x of [-.43,0,.43])k.box(0xa9683d,x,1.12,door+.19,.37,2.2,.05)
  k.pole(warm,0,1.72,door+.23,.27,.05,{rx:Math.PI/2});k.ball(brass,.46,1.05,door+.27,.07)
  for(let i=0;i<34;i++){const t=i/33*Math.PI,x=1.18*Math.cos(t),y=.2+2.95*Math.sin(t)**.6;k.ball(i%2?0x4f9150:0x6cab5a,x,y,door+.16,.24,.22,.16);k.ball([0xff8fab,0xfff4ea,0xffb3c4][i%3]!,x+.1*Math.sin(i*4),y+.1*Math.cos(i*3),door+.32,.11)}
 })
 // Windows follow the steps up, a little above the eyes of whoever climbs.
 for(const a of [1.15,2.1,3.05,4,4.95]){const y=climb(a)+1.15,side=group(g);side.rotation.y=a;k.within(0,0,0,{ry:a},()=>archWindow(k,side,0,y,wide(y)-.02,1,1.6,1,warm,trim))}
}
export function footSteps(k:Joiner,posts:Spot[]){
 const {start,end,gate}=tower,n=112,step=(end-start)/n,reach=rail-wide(0)+.32,at=rail-reach/2
 for(let i=0;i<n;i++){
  const a=start+(i+.5)*step,y=climb(a),[x,z]=ring(a,at)
  k.within(x,y,z,{ry:a},()=>{k.box(i%2?stone:pale,0,-.17,0,step*rail+.04,.36,reach,undefined,.03);k.box(0xfff6e4,0,.02,.1,.07,.03,1.75)})
  if(i%3===0){const [u,v]=ring(a,rail);k.pole(white,u,y+.5,v,.05,1.05);k.ball(brass,u,y+1.06,v,.08)}
  // Round piers with a bracket below the tread, each on its own footing.
  if(i%9===4&&y>1.4){const [u,v]=ring(a,rail-.5);k.pole(white,u,(y-.5)/2,v,.3,y-.5);k.box(trim,u,y-.52,v,.8,.24,.8,{ry:a});k.box(stone,u,.16,v,.92,.4,.92,{ry:a});if(y>5)k.pole(trim,u,y/2,v,.36,.22)}
  if(i%14===7){const [u,v]=ring(a,rail);k.pole(navy,u,y+1.5,v,.035,1);posts.push([u,y+2.08,v])}
 }
 // A sloping beam ties the piers together under the treads.
 const curve=(r:number,lift:number):Spot[]=>Array.from({length:70},(_,i)=>{const a=start+i/69*(end-start),[x,z]=ring(a,r);return [x,climb(a)+lift,z]})
 k.tube(trim,.13,curve(rail-.5,-.4),6);k.tube(brass,.06,curve(rail,1),7);k.tube(white,.035,curve(rail,.55),5)
 // Landing between the last tread and the gallery, on two stout piers.
 for(let i=0;i<9;i++){const a=end+(i+.5)*(gate-end)/9,[x,z]=ring(a,8.32);k.box(i%2?stone:pale,x,B-.17,z,.74,.36,2,{ry:a});if(i%2){const [u,v]=ring(a,rail);k.pole(white,u,B+.5,v,.05,1.05);k.ball(brass,u,B+1.06,v,.08)}}
 for(const a of [end+.1,gate-.08]){const [u,v]=ring(a,rail-.5);k.pole(white,u,(B-.5)/2,v,.34,B-.5);k.box(trim,u,B-.46,v,.86,.24,.86,{ry:a});k.box(stone,u,.16,v,1,.4,1,{ry:a});k.pole(trim,u,B/2,v,.4,.22)}
 const last=(lift:number):Spot[]=>Array.from({length:12},(_,i)=>{const a=end+i/11*(gate-end),[x,z]=ring(a,rail);return [x,B+lift,z]})
 const gateway=(a:number,from:number,to:number,lift:number):Spot[]=>[from,to].map(r=>{const [x,z]=ring(a,r);return [x,B+lift,z]})
 const loop=(lift:number):Spot[]=>Array.from({length:60},(_,i)=>{const a=gate+i/59*(Math.PI*2-(gate-end)),[x,z]=ring(a,7.37);return [x,B+lift,z]})
 for(const [c,r,h] of [[brass,.06,1],[white,.035,.55]] as const){k.tube(c,r,last(h),7);k.tube(c,r,gateway(gate,7.37,rail,h),6);k.tube(c,r,loop(h),7)}
 for(let i=0;i<44;i++){const a=gate+i/43*(Math.PI*2-(gate-end)),[u,v]=ring(a,7.37);k.pole(white,u,B+.5,v,.045,1.05);if(i%6===3){k.pole(navy,u,B+1.5,v,.035,1);posts.push([u,B+2.08,v])}else k.ball(brass,u,B+1.06,v,.07)}
}
