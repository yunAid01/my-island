import type {Joiner} from '../parts/house-kit.ts'
import {daisy,rose,tulip} from '../flowers/flower-models.ts'
import {bugloss,crown,greens,lathe,leaf,lotus,mushroom,pad} from './plants.ts'
import type {Bed} from './room-kit.ts'

// Six glass houses, one per insect. Every one is the place it was caught in,
// drawn as a little stage: its own ground, plants and colour.
export type Stage={ground:number,frame:number,back:number,name:string,build:(k:Joiner,w:number,d:number)=>void}
const comb=(k:Joiner,c:number,x:number,y:number,z:number,r:number,deep:number)=>{k.within(x,y,z,{rx:Math.PI/2},()=>lathe(k,c,0,0,0,[[0,0],[r,0],[r,deep],[0,deep]],6))}
export const stages:readonly Stage[]=[
 {name:'귤빛 꽃길',ground:0x7fbf5a,frame:0xf09a3c,back:0xffe6b8,build(k,w,d){
  for(let i=0;i<30;i++){const x=(k.roll()-.5)*(w*2-.5),z=(k.roll()-.6)*(d*1.6),h=.45+.55*k.roll();[daisy,tulip,rose][i%3]!(k,[0xff9e24,0xffd04f,0xff6f61,0xffffff][i%4]!,x,h,z,1.7);k.pole(0x5aa04c,x,h/2,z,.018,h);if(i%3===0)crown(k,greens,x,.02,z,4,.4,.06,.9,.2)}
  for(const s of [-1,1]){k.tube(0x8a5c40,.09,[[s*w*.78,0,-d*.55],[s*w*.7,.9,-d*.55],[s*w*.45,1.6,-d*.5]],7);for(let i=0;i<9;i++)k.ball(i%3?greens[i%4]!:0xff9e24,s*w*(.35+.05*i),1.62+.13*Math.sin(i*2),-d*.5+.12*Math.cos(i*3),.24,.18,.2)}
 }},
 {name:'꿀벌 마을',ground:0xb9c95a,frame:0xe8a52c,back:0xffefb0,build(k,w,d){
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){const x=(i-3)*.6+(j%2?.3:0),y=.42+j*.52;if(Math.abs(x)>w-.3)continue;comb(k,0xe59a26,x,y,-d+.12,.34,.24);comb(k,(i+j)%3?0xffc94d:0xfff0a8,x,y,-d+.2,.26,.2)}
  // A straw skep on a stool, and a pot running over with honey.
  k.pole(0x9a6a3f,-w*.5,.25,.1,.5,.1);for(const a of [0,2.1,4.2])k.pole(0x7a5238,-w*.5+.35*Math.cos(a),.1,.1+.35*Math.sin(a),.05,.3)
  for(let i=0;i<7;i++){const t=i/6;lathe(k,i%2?0xe8b95c:0xd9a248,-w*.5,.3+i*.13,.1,[[.0,0],[.46*Math.sqrt(1-t*t*.86),.0],[.48*Math.sqrt(1-t*t*.86),.07],[.42*Math.sqrt(1-t*t*.86),.14],[0,.14]],20)}k.ball(0x5a3a26,-w*.5,.42,.56,.12,.1,.04)
  lathe(k,0xc9713a,w*.45,.02,.2,[[.2,0],[.34,.15],[.36,.4],[.27,.56],[.31,.62],[.24,.62]],20);k.ball(0xffb92e,w*.45,.62,.2,.25,.07,.25);for(let i=0;i<4;i++)k.ball(0xffb92e,w*.45+.3*Math.cos(i*1.1+.6),.46-.07*i,.2+.3*Math.sin(i*1.1+.6),.06,.18,.05)
  for(let i=0;i<14;i++){const x=(i/13-.5)*(w*2-.5);bugloss(k,[0x8f7af0,0xf08ab8,0xffffff][i%3]!,x,0,d*.72+.1*Math.sin(i*3),.5+.1*(i%3))}
 }},
 {name:'물빛 연못',ground:0x6fae74,frame:0x35a9b5,back:0xc9f0f2,build(k,w,d){
  const pool=(c:number,r:number,y:number)=>k.within(0,y,0,{},()=>k.loft(c,[[0,w*r,d*r],[.06,w*r,d*r]],2.4,a=>1+.05*Math.sin(a*3)));pool(0xe8dcae,.93,0);pool(0x3fbccc,.85,.03);pool(0x6fd6de,.55,.05)
  for(const [x,z,r] of [[-.9,.35,.36],[.7,-.2,.42],[1.3,.6,.26]] as const)pad(k,x,.13,z,r,0x5dab57,x*2);lotus(k,.7,.17,-.2,.6,0xff9fc6);lotus(k,-.9,.17,.35,.5,0xfff0f4)
  for(const s of [-1,1])for(let i=0;i<8;i++){const x=s*(w*.8-.1*(i%4)),z=-d*.7+i*.2;k.within(x,0,z,{ry:i*2.2},()=>{leaf(k,0x5fa85a,1.1,.045,1.2,.15);if(i%2){k.tube(0x6aa85c,.014,[[0,0,0],[.02,.6,0],[.04,1.25,.03]],4);k.pole(0x8a5a3a,.04,1.3,.03,.05,.32)}})}
  for(const [x,z,r] of [[-.2,.9,.16],[.25,.95,.12],[-1.6,.85,.2],[1.75,.1,.18]] as const)k.ball(0xa9b4b8,x,.1,z,r,r*.6,r*.8)
 }},
 {name:'무당벌레 잎동산',ground:0x5fa850,frame:0xe4473f,back:0xffd9d2,build(k,w,d){
  // Seen from an insect's height: giant leaves, clover and dew.
  for(let i=0;i<9;i++){const x=(i/8-.5)*(w*2-.8),z=-d*.45+.25*(i%3);k.within(x,0,z,{ry:.4*Math.sin(i*2)},()=>{k.tube(0x5a9f48,.045,[[0,0,-.2],[0,.55+.2*(i%3),-.22],[0,.8+.28*(i%3),-.05]],6);k.within(0,.8+.28*(i%3),-.05,{},()=>leaf(k,greens[i%4]!,1.05,.32,.3,.45))})}
  for(let i=0;i<8;i++){const x=(i/7-.5)*(w*2-.7),z=d*.45+.2*Math.sin(i*2),h=.32+.12*(i%3);k.pole(0x5a9f48,x,h/2,z,.025,h);for(let q=0;q<(i===3?4:3);q++){const a=q*Math.PI*2/(i===3?4:3);k.ball(0x5fbf55,x+.14*Math.cos(a),h,z+.14*Math.sin(a),.14,.035,.12);k.ball(0xb9e58a,x+.14*Math.cos(a),h+.03,z+.14*Math.sin(a),.06,.012,.05)}}
  for(let i=0;i<9;i++)k.ball(0xe3fbff,(k.roll()-.5)*(w*2-1),1.0+.3*k.roll(),-d*.1+.3*k.roll(),.05);mushroom(k,w*.68,0,.3,.95,0xe4473f);mushroom(k,w*.86,0,.62,.55,0xf0705f)
 }},
 {name:'은하 숲',ground:0x3a4a86,frame:0x5a78e0,back:0x27306e,build(k,w,d){
  for(let i=0;i<6;i++){const x=(i/5-.5)*(w*2-.7),h=1.5+.45*(i%3);k.tube(0x6a78c0,.08,[[x,0,-d*.55],[x+.06,h*.5,-d*.55],[x,h,-d*.5]],7);for(let q=0;q<8;q++){const a=q*2.4;k.ball([0x5a6fd0,0x7a8cf0,0x8fd0ff][q%3]!,x+.32*Math.cos(a),h+.16*Math.sin(q*3),-d*.5+.2*Math.sin(a),.24,.19,.2)}}
  for(let i=0;i<34;i++)k.ball(i%4?0xfff2b0:0xa9d8ff,(k.roll()-.5)*(w*2-.3),.9+1.35*k.roll(),-d+.12,.022+.02*(i%3))
  k.within(w*.55,2.0,-d+.14,{},()=>{k.ball(0xfff0b8,0,0,0,.3,.3,.03);k.ball(0x27306e,.12,.08,.02,.25,.25,.03)})
  for(let i=0;i<13;i++){const x=(i/12-.5)*(w*2-.6),z=d*.4+.2*Math.sin(i*2.3),h=.4+.2*(i%3);k.pole(0x5f86b0,x,h/2,z,.018,h);for(let q=0;q<5;q++){const a=q*1.257;k.ball([0x8fb8ff,0xc7a6ff,0xffffff][i%3]!,x+.09*Math.cos(a),h,z+.09*Math.sin(a),.07,.025,.05,{ry:-a})}k.ball(0xfff0a8,x,h+.02,z,.04)}
 }},
 {name:'반딧불 동굴',ground:0x2f5a48,frame:0x7fc23f,back:0x17352f,build(k,w,d){
  for(let i=0;i<9;i++){const x=(i/8-.5)*(w*2-.4),t=.35+.35*((i*5)%3)/2;k.cone(0x4a6a60,x,2.38-t/2,-d*.55+.2*(i%2),.2,t,{rx:Math.PI});k.cone(0x56786c,x+.15,.14+t*.3,-d*.6,.22,.4+t*.6)}
  for(const [x,z,s,c] of [[-w*.6,-.1,1.05,0x7fe0a0],[-w*.35,.35,.6,0xb8f07a],[w*.2,-.2,.8,0x6fd6c0],[w*.62,.1,1.2,0xb8f07a],[w*.82,.55,.5,0x7fe0a0]] as const)mushroom(k,x,0,z,s,c,0xf4ffd8)
  for(let i=0;i<8;i++)crown(k,[0x3f9a6a,0x4fae7a,0x2f7a5a],(i/7-.5)*(w*2-.6),.02,d*.45+.15*(i%2),6,.55,.08,.8,.45)
  for(let i=0;i<9;i++)k.within((i/8-.5)*(w*2-.7),2.4,-d*.2,{},()=>{for(let q=0;q<4;q++)k.ball([0x3f8f62,0x5fae72][q%2]!,.03*Math.sin(q*2),-.12*q,0,.07,.075,.05)})
 }}
]
// Timber, glass bars and a tiled little roof, in the insect's own colour.
export function cabinet(k:Joiner,b:Bed,s:Stage){
 const w=b.w,d=b.d,base=.5,high=2.45
 k.within(b.x,0,b.z,{},()=>{
  k.box(0x8a5c40,0,base/2,0,w*2,base,d*2);k.box(s.frame,0,base-.04,0,w*2+.12,.12,d*2+.12);k.box(0x6b4430,0,.06,0,w*2+.08,.12,d*2+.08)
  for(let i=0;i<Math.round(w*2/.5);i++){const x=-w+.25+i*.5;comb(k,s.frame,x,.27,d-.02,.13,.05);comb(k,0xfff0c8,x,.27,d,.08,.05)}
  k.box(s.ground,0,base+.03,0,w*2-.1,.06,d*2-.1,undefined,0);k.box(s.back,0,base+high/2,-d+.05,w*2-.1,high,.06,undefined,0)
  for(const x of [-1,1])for(const z of [-1,1])k.box(s.frame,x*(w-.03),base+high/2,z*(d-.03),.13,high,.13)
  for(const z of [-1,1])k.box(s.frame,0,base+high,z*(d-.03),w*2+.06,.14,.14);for(const x of [-1,1])k.box(s.frame,x*(w-.03),base+high,0,.14,.14,d*2)
  for(const x of [-1,1])for(let j=0;j<2;j++)k.box(s.frame,x*(w-.03),base+high*(j+1)/3,0,.05,.05,d*2)
  for(const x of [-1,1]){k.within(x*(w-.35),base+high+.12,d,{},()=>{for(const e of [-1,1])k.ball(s.frame,e*.12,.05,0,.14,.09,.05,{rz:e*.5});k.ball(0xfff4d0,0,.03,.03,.05)})}
  k.within(0,base+.06,0,{},()=>s.build(k,w-.1,d-.1))
 })
}
