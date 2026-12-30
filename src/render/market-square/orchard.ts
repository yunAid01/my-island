import * as T from 'three'
import {slope,type Joiner} from '../parts/house-kit.ts'
import {lamps} from '../grand-station/kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import {bed} from './hall.ts'
import {crop} from './produce.ts'

const wood=0x9a5f3c,pale=0xf6e2bb,leaf=0x5aa84f
const fruits=['apple','orange','peach'] as const
const peach=(k:Joiner,x:number,y:number,z:number,s:number)=>{k.ball(0xffb58f,x,y,z,.125*s);k.ball(0xf58a7c,x+.04*s,y+.03*s,z+.03*s,.1*s);k.ball(leaf,x-.03*s,y+.13*s,z,.06*s,.02*s,.035*s,{rz:-.4})}
const fruit=(k:Joiner,kind:number,x:number,y:number,z:number,s:number)=>kind===2?peach(k,x,y,z,s):crop[fruits[kind]!]!(k,x,y,z,s)
function basket(k:Joiner,kind:number,x:number,z:number,s=1){
 k.pole(0xc98f55,x,.17*s,z,.3*s,.34*s);for(const y of [.06,.3])k.pole(0x9a6236,x,y*s,z,.315*s,.05*s)
 for(let i=0;i<10;i++){const a=i*2.4,r=.075*Math.sqrt(i)*s;fruit(k,kind,x+r*Math.cos(a),(.44-.1*(i/10))*s,z+r*Math.sin(a),s)}
}
// A little timber stall under a shingle roof, with a fruit tree at each end.
export function orchardStallHouse(k:Joiner,g:T.Group){
 k.stones(0xd9bd93,0,0,0,4.1,.2,2.8,1,.6,0x86705c)
 k.box(pale,0,1.3,-1.22,3.8,2.2,.14);for(let i=-3;i<=3;i++)k.box(wood,i*.6,1.3,-1.13,.05,2.2,.04)
 for(const s of [-1,1]){for(const z of [-1.2,1.2])k.box(wood,s*1.88,1.35,z,.2,2.35,.2);k.box(pale,s*1.88,.72,0,.1,1,2.2);k.box(wood,s*1.88,1.24,0,.18,.09,2.3)}
 k.box(wood,0,2.5,1.2,4,.2,.2)
 k.gable({line:slope(2.3,1.35,6,.3),y:2.55,half:1.98,fill:pale,wall:1.86,trim:wood,colors:[0xd9584a,0xc64a40,0xe8705e],tile:'round',step:.32})
 k.valance([0xd9584a,0xfff4dc],0,2.5,1.62,3.9,13,.3)
 for(const x of [-1.2,0,1.2])bed(k,x,.75,1.12,0xb0764a,pale,leaf)
 for(let j=0;j<3;j++)for(let i=0;i<9;i++)fruit(k,j,-1.2+j*1.2+(i%3-1)*.29,1.24-.05*Math.floor(i/3)+.03,.45+Math.floor(i/3)*.29,1.05)
 for(let j=0;j<2;j++){k.box(wood,0,1.15+j*.62,-.98,3.4,.07,.36);for(let i=0;i<9;i++){const x=-1.5+i*.375;k.pole([0xe5574a,0xf7a43c,0xffb58f][(i+j)%3]!,x,1.34+j*.62,-.98,.09,.26);k.pole(pale,x,1.49+j*.62,-.98,.095,.05)}}
 fruit(k,0,0,4.32,1.3,3.6)
 // Trees heavy with apples and mandarins.
 for(const s of [-1,1]){
  k.tube(wood,.1,[[s*1.95,0,-1.5],[s*2,.9,-1.55],[s*1.9,1.9,-1.6],[s*1.95,2.7,-1.6]],7)
  for(const [x,y,z,r] of [[1.95,3.25,-1.6,.72],[2.35,2.85,-1.45,.5],[1.55,2.95,-1.9,.5],[1.9,3.75,-1.65,.45]] as const){
   k.ball(leaf,s*x,y,z,r,r*.86,r)
   for(let i=0;i<8;i++){const a=i*2.4,v=.7-i*.18,q=Math.sqrt(Math.max(0,1-v*v));fruit(k,s<0?0:1,s*x+q*r*Math.cos(a),y+v*r*.86,z+q*r*Math.sin(a),.8)}
  }
 }
 basket(k,0,1.55,1.72);basket(k,1,.98,1.86,.85);basket(k,2,-2.05,1.62,.9)
 // A picking ladder leans on the wall.
 k.within(2.16,.05,.1,{rz:.2},()=>{for(const z of [-.22,.22])k.box(0xc98f55,0,1,z,.06,2,.06);for(let i=0;i<6;i++)k.box(0xc98f55,0,.3+i*.3,0,.05,.05,.46)})
 lamps(g,0xffdf9c,[-1.2,0,1.2].map(x=>[x,2.12,1.15] as const),.12,.35,1.7);for(const x of [-1.2,0,1.2]){k.pole(0x4a4440,x,2.34,1.15,.012,.3);k.cone(0xd9584a,x,2.25,1.15,.18,.14)}
 wallSign(g,'과수원 시장',1.9,.46,0,3.05,1.98,['#fff5dc','#d9584a','#6b3a2a'])
}
