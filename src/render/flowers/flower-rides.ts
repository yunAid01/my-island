import type {Joiner} from '../parts/house-kit.ts'
import {bead,clipped,loop} from '../parts/soft-shapes.ts'
import {bouquet,collar,daisy,rose} from './heads.ts'

// The two flower pieces with a body of their own: a bicycle and a clipped bear.
const {cos,sin,PI}=Math,wood=0xb0764a,honey=0xd9a56e,white=0xfff8ec,dark=0x4d4850
function basket(k:Joiner,x:number,y:number,w:number,h:number,d:number){
 k.box(0x6e4a30,x,y-.01,0,w-.05,h-.03,d-.05)
 const rows=3
 for(let j=0;j<rows;j++)for(const s of [-1,1]){k.box(j%2?honey:wood,x,y-h/2+(j+.5)*h/rows,s*(d/2-.015),w,h/rows-.012,.035);k.box(j%2?wood:honey,x+s*(w/2-.015),y-h/2+(j+.5)*h/rows,0,.035,h/rows-.012,d-.04)}
 for(const s of [-1,1]){k.box(0xe6bb86,x,y+h/2,s*d/2,w+.05,.035,.05);k.box(0xe6bb86,x+s*w/2,y+h/2,0,.05,.035,d)}
}
export function wheels(k:Joiner){
 const c=0x58b0b8
 for(const s of [-1,1]){
  loop(k,dark,s*.56,.38,0,.34,.038,undefined,24);loop(k,0xe8e4da,s*.56,.38,0,.3,.014,undefined,20)
  for(let i=0;i<5;i++)k.box(0xe8e4da,s*.56,.38,0,.6,.012,.012,{rz:i*PI/5});k.pole(0xe8b650,s*.56,.38,0,.035,.12,{rx:PI/2})
  k.tube(c,.02,Array.from({length:6},(_,i)=>{const a=(s>0?.35:1.0)+i*.36;return [s*.56+.41*cos(a),.38+.41*sin(a),0] as const}),5)
 }
 k.tube(c,.032,[[-.56,.38,0],[-.18,.42,0],[.4,.84,0]]);k.tube(c,.032,[[-.56,.38,0],[-.28,.86,0],[.4,.84,0]]);k.tube(c,.032,[[-.18,.42,0],[-.24,.7,0],[-.3,.98,0]]);k.tube(c,.032,[[.56,.38,0],[.44,.75,0],[.36,1.12,0]])
 bead(k,wood,-.32,1.01,0,.17,.045,.085,2);loop(k,0xe8b650,-.18,.42,.045,.07,.016);for(const s of [-1,1]){k.box(dark,-.18+s*.1,.42-s*.06,s*.08,.1,.025,.08)}
 k.pole(dark,.36,1.14,0,.018,.5,{rx:PI/2});for(const s of [-1,1])k.pole(wood,.36,1.14,s*.24,.028,.1,{rx:PI/2});bead(k,0xe8b650,.42,1.16,.1,.035,.03,.035,1)
 basket(k,.68,.98,.36,.24,.42);basket(k,-.72,.82,.42,.2,.38)
 k.box(dark,.52,.92,0,.1,.03,.05);k.pole(dark,-.68,.58,0,.014,.34);k.box(dark,-.5,.73,0,.4,.025,.12)
 for(let i=0;i<4;i++){collar(k,.6+(i%2)*.16,1.1,i<2?-.1:.1,.19,5);collar(k,-.8+(i%2)*.17,.92,i<2?-.09:.09,.19,5)}
 for(let i=0;i<9;i++)k.within(.55+(i%3)*.13,1.19+.05*(i%2),-.14+Math.floor(i/3)*.14,{rx:-1.1+.45*Math.floor(i/3),ry:.3*(i%3-1)},()=>daisy(k,[white,0xff9fb5,0xffd45c][i%3]!,0,0,0,1.05))
 for(let i=0;i<9;i++)rose(k,[0xf0607f,0xffc83d,0xa98be8][(i*2)%3]!,-.86+(i%3)*.14,.99+.04*(i%2),-.13+Math.floor(i/3)*.13,1.12)
}
// Every rounded part is a clump of leaves, so it reads as a bush cut to a bear.
export function bear(k:Joiner){
 const g={low:0x43803a,mid:0x65a84c,high:0x9bce66}
 k.pole(0xdcd3c2,0,.05,0,.52,.14);k.pole(0xf0e8d9,0,.13,0,.48,.07)
 clipped(k,0,.62,0,.4,.13,g,.45);clipped(k,0,1.3,0,.345,.12,g,.33)
 for(const s of [-1,1]){
  clipped(k,s*.28,1.6,0,.13,.09,g);bead(k,0xffb6c8,s*.28,1.6,.105,.07,.07,.045,2)
  clipped(k,s*.4,.84,.12,.13,.1,g,.19);clipped(k,s*.22,.27,.26,.165,.1,g,.14);bead(k,0xffc9d4,s*.22,.27,.425,.07,.06,.025,2)
  bead(k,0x2f2a33,s*.125,1.37,.33,.036,.044,.026,2);bead(k,white,s*.125+.012,1.385,.353,.011,.013,.008,1)
  bead(k,0xffa9b8,s*.215,1.27,.3,.05,.034,.02,1)
 }
 bead(k,0xdcecb4,0,1.225,.29,.15,.115,.115,2);bead(k,0x2f2a33,0,1.27,.4,.046,.035,.026,2);k.box(0x2f2a33,0,1.2,.402,.012,.05,.012)
 for(const s of [-1,1])bead(k,0xf0476a,s*.1,1,.385,.095,.065,.04,2,{rz:s*.3});bead(k,0xd93458,0,1,.41,.04,.045,.04,2)
 daisy(k,white,.2,1.6,.2,1.25);for(let i=0;i<8;i++){const a=i*PI/4;k.within(.47*cos(a),.17,.47*sin(a),{},()=>rose(k,i%2?0xff9fb5:white,0,.03,0,.8));collar(k,.47*cos(a),.16,.47*sin(a),.13,4)}
 bouquet(k,.44,.98,.24,.07,.06,.07,5,[0xffc83d,0xf0607f],.62)
 k.pole(0x5c9a45,.42,.88,.24,.02,.14,{rz:sin(.2)})
}
