import type {Joiner} from '../parts/house-kit.ts'
import {bugloss,crown,greens,lathe,leaf} from './plants.ts'
import {bed,type Bed} from './room-kit.ts'

// Four more beds for the larger glasshouse.
function fruitTree(k:Joiner,x:number,z:number,h:number,r:number,fruit:number,tub:number){
 lathe(k,tub,x,0,z,[[.24,0],[.33,.1],[.38,.42],[.31,.42],[0,.38]],16);k.tube(0x8a5c40,.075,[[x,.35,z],[x+.05,h*.6,z],[x,h,z]],7)
 for(let i=0;i<13;i++){const v=1-(i+.5)/13*2,a=i*2.4,q=Math.sqrt(1-v*v)*r;k.ball(greens[i%4]!,x+q*.7*Math.cos(a),h+r*.75+v*r*.7,z+q*.7*Math.sin(a),r*.52,r*.44,r*.52)}
 for(let i=0;i<14;i++){const v=.8-(i+.5)/14*1.6,a=i*2.4+.6,q=Math.sqrt(1-v*v)*r;k.ball(fruit,x+q*1.06*Math.cos(a),h+r*.75+v*r*1.02,z+q*1.06*Math.sin(a),.1,.105,.1)}
}
export function fruits(k:Joiner,b:Bed){
 bed(k,b,0x7a5238,0xd9b98a,.26,0x8a6a48)
 k.within(b.x,.26,b.z,{},()=>{
  fruitTree(k,-2.4,-.25,1.35,.62,0xff9a2e,0x5fa6b0);fruitTree(k,2.35,-.25,1.3,.6,0xffe04a,0xe98da2);fruitTree(k,1.0,-.45,1.75,.6,0xe8433f,0xf0c25c)
  // A banana plant with a hand of fruit and its purple flower.
  k.tube(0x9fb85c,.16,[[-.75,0,-.45],[-.72,1.1,-.45],[-.7,2.0,-.45]],9);crown(k,[0x5fb35a,0x7cc35a,0x3f9a58],-.7,2.0,-.45,9,1.35,.27,.8,.75,.12)
  k.tube(0x8fae50,.035,[[-.7,2.0,-.4],[-.45,2.05,-.05],[-.4,1.35,.1]],6);for(let j=0;j<3;j++)for(let i=0;i<7;i++){const a=i*.9;k.ball(0xffd83f,-.41+.16*Math.cos(a),1.75-.2*j,.08+.16*Math.sin(a),.05,.13,.05,{rz:-.5*Math.cos(a),rx:.5*Math.sin(a)})}k.ball(0x8a3f72,-.4,1.18,.1,.09,.16,.09)
  // Pineapples and strawberries along the front.
  for(const x of [-1.5,.25,1.7]){crown(k,[0x7fae7a,0x5f9a72],x,.03,.55,9,.5,.06,.9,.2);k.ball(0xe8a03a,x,.48,.55,.16,.23,.16);for(let i=0;i<12;i++)k.ball(0xf5c75a,x+.15*Math.cos(i*2.4),.33+.026*i,.55+.15*Math.sin(i*2.4),.035);crown(k,[0x5fa85a],x,.68,.55,7,.26,.04,1.2,.1)}
  for(let i=0;i<9;i++){const x=-2.7+i*.66;if(Math.abs(x-.25)<.3)continue;for(let q=0;q<3;q++)k.within(x,.02,.95,{ry:q*2.1},()=>leaf(k,0x4f9a52,.24,.1,.6,.3));k.ball(0xf0384a,x+.1,.12,1.03,.075,.095,.075);k.ball(0xf0384a,x-.1,.1,1.0,.06,.08,.06);k.ball(0xffffff,x,.24,.92,.05,.03,.05)}
 })
}
function trap(k:Joiner,x:number,z:number,h:number,turn:number,s=1){
 k.within(x,0,z,{ry:turn},()=>{
  k.tube(0x6fb352,.04*s,[[0,0,0],[0,h*.6,.1],[0,h,.22]],6)
  k.within(0,h+.05,.3,{rx:-.25},()=>{for(const e of [-1,1])k.within(0,0,0,{rx:e*.62},()=>{
   k.ball(0x7cc35a,0,e*.03*s,.14*s,.27*s,.06*s,.25*s);k.ball(0xf0506a,0,-e*.015*s,.15*s,.22*s,.05*s,.2*s)
   for(let i=0;i<8;i++){const a=(i/7-.5)*2.5;k.cone(0xf6f7c8,.26*s*Math.sin(a),-e*.05*s,.14*s+.25*s*Math.cos(a),.022*s,.15*s,{rx:e*2.7})}
  })})
 })
}
export function snappers(k:Joiner,b:Bed){
 bed(k,b,0x4f5a3a,0xa8b88a,.3,0x5f6a48)
 k.within(b.x,.3,b.z,{},()=>{
  for(let i=0;i<20;i++)k.ball([0x6f9a4a,0x86ad52,0x5a8a50][i%3]!,(k.roll()-.5)*5.6,.03,(k.roll()-.5)*2.1,.3,.1,.22)
  trap(k,-1.6,-.25,1.45,.1,1.75);trap(k,-.35,.15,.8,-.25,1.2);trap(k,-2.5,.4,.65,.35,1.05);trap(k,.3,-.5,1.1,.2,1.2);trap(k,-1.0,.75,.4,.1,.8)
  // Tall pitchers with frilled lids, green to wine red.
  for(const [x,z,s,c] of [[1.15,-.35,1.35,0xc8485a],[1.75,.05,1.05,0xe88a5a],[2.4,-.4,1.5,0xa8508a],[2.65,.45,.85,0x9fc25a],[1.2,.65,.75,0xe0607a]] as const){
   lathe(k,c,x,0,z,[[.05*s,0],[.12*s,.2*s],[.17*s,.55*s],[.13*s,.85*s],[.2*s,1.0*s],[.22*s,1.04*s],[.17*s,1.03*s],[.1*s,.8*s]],16);lathe(k,0xf7e0a0,x,1.0*s,z,[[.18*s,0],[.24*s,.03*s],[.18*s,.06*s]],16)
   for(let i=0;i<8;i++)k.ball(0x7a2f45,x+.15*s*Math.cos(i*2.4),(.3+.07*i)*s,z+.15*s*Math.sin(i*2.4),.025*s);k.within(x,1.02*s,z-.16*s,{rx:-.7},()=>leaf(k,c,.5*s,.17*s,.4,.3))}
  // Sundews, each hair with its bead of glue.
  for(const [x,z] of [[.35,.75],[1.85,.8],[-2.0,.95]] as const)for(let i=0;i<6;i++){const a=i*1.05,r=.24;k.tube(0x9fc25a,.018,[[x,0,z],[x+r*.5*Math.cos(a),.16,z+r*.5*Math.sin(a)],[x+r*Math.cos(a),.24,z+r*Math.sin(a)]],4);k.ball(0xf07a6a,x+r*Math.cos(a),.25,z+r*Math.sin(a),.07,.03,.07);for(let q=0;q<5;q++)k.ball(0xffd9e4,x+r*Math.cos(a)+.06*Math.cos(q*1.26),.3,z+r*Math.sin(a)+.06*Math.sin(q*1.26),.018)}
 })
}
function sunflower(k:Joiner,x:number,z:number,h:number,s:number){
 k.pole(0x5a9f48,x,h/2,z,.035,h);for(const e of [-1,1])k.within(x,h*(e>0?.55:.38),z,{ry:e*1.3},()=>leaf(k,0x57a34e,.42,.15,.3,.6))
 k.within(x,h,z+.04,{rx:-.28,ry:.12*Math.sin(x*5)},()=>{for(let i=0;i<14;i++){const a=i*.449;k.ball(i%2?0xffc42e:0xffb01f,.24*s*Math.cos(a),.24*s*Math.sin(a),i%2?0:-.02,.13*s,.055*s,.025*s,{rz:a})}k.pole(0x6b4026,0,0,.02,.16*s,.06,{rx:Math.PI/2});k.pole(0x8a5630,0,0,.055,.1*s,.02,{rx:Math.PI/2})})
}
export function sunny(k:Joiner,b:Bed){
 k.within(b.x,0,b.z,{},()=>{
  k.loft(0xeadfc4,[[0,b.w,b.d],[.24,b.w,b.d],[.3,b.w-.06,b.d-.06]],3.2);k.loft(0x86b85a,[[.28,b.w-.12,b.d-.12],[.42,b.w-.5,b.d-.45],[.55,b.w-1.1,b.d-.9]],2.6)
  for(const [x,z,h,s] of [[-.9,-.45,1.75,1],[-.2,-.6,2.15,1.15],[.55,-.5,1.85,1.05],[1.2,-.35,1.45,.9],[-1.45,-.2,1.3,.85],[.15,-.1,1.4,.9]] as const)sunflower(k,x,z,h,s)
  for(let i=0;i<26;i++){const a=(i/25*1.25-.125)*Math.PI,q=.8+.07*(i%2);bugloss(k,[0x8f7af0,0xb09bf7,0x7a62dc][i%3]!,(b.w-.2)*q*Math.cos(a),.3,(b.d-.15)*q*Math.sin(a),.5+.08*(i%3))}
  for(let i=0;i<10;i++){const x=-1.2+i*.27,z=.35+.12*Math.sin(i*2);k.ball(0xe8483f,x,.68,z,.1,.05,.1);k.ball(0x3a2c36,x,.72,z,.035);k.pole(0x5a9f48,x,.5,z,.012,.34)}
 })
}
export function topiary(k:Joiner,b:Bed){
 k.within(b.x,0,b.z,{},()=>{
  k.loft(0xf0e4ca,[[0,b.w,b.d],[.24,b.w,b.d],[.3,b.w-.06,b.d-.06]],3.2);k.loft(0x6fb352,[[.28,b.w-.12,b.d-.12],[.34,b.w-.2,b.d-.2]],3.2)
  // A pig in clipped box, two piglets after it, bows and all.
  const pig=(x:number,z:number,s:number,bow:number)=>k.within(x,.32,z,{ry:.25},()=>{
   const tuft=(c:number,px:number,py:number,pz:number,w:number,h=w,d=w)=>{k.ball(c,px*s,py*s,pz*s,w*s,h*s,d*s);for(let i=0;i<22;i++){const v=1-(i+.5)/22*2,a=i*2.4,q=Math.sqrt(1-v*v);k.ball(greens[i%2]!,(px+w*.93*q*Math.cos(a))*s,(py+h*.93*v)*s,(pz+d*.93*q*Math.sin(a))*s,.13*s,.1*s,.13*s)}}
   for(const e of [-1,1])for(const u of [-.32,.32])k.pole(0x4f9a4c,u*s,.16*s,e*.22*s,.12*s,.34*s)
   tuft(0x5fae55,0,.62,0,.58,.44,.42);tuft(0x68b85a,.55,.86,.05,.36,.34,.34)
   k.pole(0x8fce74,.93*s,.82*s,.07*s,.16*s,.16*s,{rz:Math.PI/2});for(const e of [-1,1]){k.ball(0x3f7f45,1.02*s,.82*s,(.07+e*.06)*s,.03*s);k.ball(0x2f3a2c,.86*s,1.0*s,(.05+e*.16)*s,.045*s);k.within(.5*s,1.14*s,(.05+e*.2)*s,{rz:-.3,rx:e*.4},()=>k.cone(0x4f9a4c,0,.05*s,0,.13*s,.28*s))}
   k.tube(0x4f9a4c,.035*s,[[-.58*s,.7*s,0],[-.72*s,.82*s,.05*s],[-.66*s,.92*s,0],[-.78*s,.95*s,-.04*s]],6)
   for(const e of [-1,1])k.ball(bow,(.5+e*.12)*s,1.22*s,.05*s,.12*s,.09*s,.06*s,{rz:e*.4});k.ball(0xfff3d0,.5*s,1.22*s,.08*s,.05*s)
  })
  pig(.35,-.25,1.15,0xf0607f);pig(-.95,.45,.55,0xffc83d);pig(-.2,.75,.5,0x7fb8e6)
 })
}
