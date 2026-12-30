import type {Joiner} from '../parts/house-kit.ts'
import {bugloss,cactus,crown,greens,lathe,leaf,lotus,monstera,mushroom,orchid,pad,palm,rocks,roundCactus,succulent} from './plants.ts'
import {bed,type Bed} from './room-kit.ts'
import {rose} from '../flowers/flower-models.ts'

// The six corners of the glasshouse, each with its own ground and palette.
export function desert(k:Joiner,b:Bed){
 bed(k,b,0xeac27c,0xd9a066,.34,0x9c6f46)
 k.within(b.x,.34,b.z,{},()=>{
  cactus(k,-1.55,-1.05,2.35,0x4f9a62,0xff6fa0);cactus(k,.15,-1.35,1.75,0x3f8f72,0xffcf4a);cactus(k,1.75,-1.05,1.3,0x79ab55,0xf0607f,false)
  roundCactus(k,-.75,.05,.42,0x4c9058,0xff8fb3);roundCactus(k,1.0,-.15,.34,0x5fa25a,0xffb13d);roundCactus(k,-1.95,.35,.26,0x4c9058,0xf0607f)
  for(const [x,z,r,c] of [[-1.4,1.15,.34,0x7fc0a8],[-.5,1.3,.26,0xb79ad6],[.35,.9,.36,0x8fbf7a],[1.25,1.2,.3,0x6fb3b8],[1.95,.6,.32,0xd98f9a],[2.05,1.45,.2,0x8fbf7a],[-2.1,1.4,.2,0xe0a86a]] as const)succulent(k,x,.02,z,r,c)
  k.within(2.0,0,-.3,{},()=>crown(k,[0x9ab87a,0x86a88f],0,.05,0,11,.75,.08,.95,.05))
  // A red sandstone arch and a bleached skull of a very old cow-shaped cake.
  k.tube(0xc9714a,.24,[[-.35,0,-.65],[-.3,.75,-.7],[.2,1.02,-.72],[.68,.7,-.7],[.72,0,-.65]],8);for(const [y,c] of [[.3,0xe08f5c],[.62,0xf0b07a]] as const)for(const x of [-.34,.71])k.pole(c,x,y,-.68,.262,.08)
  rocks(k,[[-1.1,.85,.16],[.8,.55,.13],[1.65,1.5,.15],[-1.75,.85,.12]],0xc98a5e)
 })
}
export function pond(k:Joiner,b:Bed){
 k.stones(0xbfc6c2,b.x,0,b.z,b.w*2,.42,b.d*2,1,.5,0x74807c);k.box(0x3fb3cc,b.x,.43,b.z,b.w*2-.4,.05,b.d*2-.4,undefined,0)
 k.within(b.x,.4,b.z,{},()=>{
  // Giant pads with turned-up rims, strong enough to sit on.
  for(const [x,z,r,t] of [[-1.15,.45,.78,.4],[.65,.75,.62,2],[1.35,-.65,.72,4.2],[-.3,-.85,.55,1.1]] as const){pad(k,x,.03,z,r,0x5dab57,t);lathe(k,0x7a9a4f,x,.02,z,[[r-.03,0],[r+.03,.09],[r-.01,.1],[r-.05,.03]],28)}
  for(const [x,z,r,t] of [[-1.95,-.6,.3,0],[-.15,1.4,.28,3],[1.95,.85,.3,5],[.55,-.2,.24,1],[-1.75,1.45,.24,2]] as const)pad(k,x,.03,z,r,[0x79bd55,0x4f9a62][Math.round(r*10)%2]!,t)
  lotus(k,-1.15,.07,.45,1.15,0xff8fb8);lotus(k,1.35,.07,-.65,1.05,0xfff0f4);lotus(k,.1,.02,.1,.85,0xc79af5);lotus(k,1.7,.02,.35,.75,0xffc45c,.75);lotus(k,-2,.02,.4,.7,0xff6f9f,.7);lotus(k,-.6,.02,-1.35,.8,0xff9fc6)
  // Reeds and iris at the back, a frog-green stone lantern in the corner.
  for(let i=0;i<9;i++)k.within(-2.1+i*.12,0,-1.55+.12*(i%3),{ry:i*2.1},()=>{leaf(k,0x5fa85a,1.25,.045,1.2,.15);k.tube(0x6aa85c,.014,[[0,0,0],[.03,.7,0],[.05,1.3,.03]],4);if(i%2)k.pole(0x8a5a3a,.05,1.36,.03,.045,.3)})
  for(let i=0;i<6;i++){const x=.2+i*.32;bugloss(k,[0x7a6cf0,0x9f8bf5,0xf5d04a][i%3]!,x,0,-1.6+.1*(i%2),.85+.12*(i%3));k.within(x,0,-1.6,{ry:i},()=>leaf(k,0x4f9a58,.7,.05,1.1,.2))}
  k.pole(0x9aa39f,2.05,.2,-1.45,.13,.5);k.box(0xaab3ae,2.05,.52,-1.45,.42,.09,.42);k.box(0xffe6a0,2.05,.7,-1.45,.24,.26,.24);k.cone(0x7f8a86,2.05,.95,-1.45,.38,.26)
 })
}
export function moonlit(k:Joiner,b:Bed){
 bed(k,b,0x3f4a66,0x5c6488,.36,0x33395a)
 k.within(b.x,.36,b.z,{},()=>{
  for(let i=0;i<22;i++)k.ball([0x3f7f74,0x4a9a86,0x5a6fae][i%3]!,(k.roll()-.5)*4.2,.04,(k.roll()-.5)*3.1,.3+.2*k.roll(),.14,.26)
  for(const [x,z,s,c] of [[-1.25,-.75,1.95,0x5a7df0],[.45,-1.0,2.35,0x8a63e0],[1.75,-.75,1.5,0x3fb7c9],[-.35,.35,1.0,0x6fd0e6],[1.0,.35,1.15,0xb479f0],[-1.85,.5,.95,0x5a7df0],[2.0,.75,.7,0x7fe0d0],[.35,1.1,.6,0x8fb0ff],[-1.1,1.2,.62,0xd08af5],[1.55,1.3,.5,0x6fd0e6]] as const)mushroom(k,x,0,z,s,c,0xe6fbff)
  // Night-blooming trumpets and curled ferns.
  for(const [x,z,h] of [[-2.1,-.35,1.25],[1.25,-1.35,1.6],[-.55,-1.4,1.7]] as const){k.tube(0x4f8a80,.03,[[x,0,z],[x+.05,h*.6,z],[x+.2,h,z+.12]],5);for(let i=0;i<3;i++)k.cone(0xf4f0ff,x+.2+.16*i-.1,h-.12-.2*i,z+.2,.16,.34,{rx:2.6});for(let i=0;i<3;i++)k.within(x,.1+.3*i,z,{ry:i*2},()=>leaf(k,0x3f8f86,.5,.1,.4,.3))}
  for(const [x,z] of [[-1.7,1.35],[.95,-.2],[2.05,.1]] as const)crown(k,[0x4fae9a,0x3f8f9a],x,.05,z,8,.6,.09,.9,.35)
  rocks(k,[[-.7,.95,.24],[.75,1.45,.2],[-2.15,1.1,.18]],0x6f77a0)
 })
}
export function orchids(k:Joiner,b:Bed){
 bed(k,b,0x6a4a3a,0xe6c9b4,.3,0x9a7866)
 k.within(b.x,.3,b.z,{},()=>{
  // Three white steps, and a mossy log with blooms growing out of it.
  for(let j=0;j<3;j++)k.box(0xfff6ea,0,.17+j*.3,-.55-j*.5,4.3,.34+j*.0,.52)
  const hue=[[0xc58af0,0x8f3fa8],[0xff9fc6,0xd83f7f],[0xffd45c,0xe0662f],[0xffffff,0xf07aa8],[0xff8a7a,0xffd45c],[0x8fa8ff,0x5a3fb0],[0xf5b0e0,0xffffff]] as const
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){const [c,lip]=hue[(i*2+j*3)%7]!,x=-1.8+i*.72,y=.34+j*.3,z=-.5-j*.5;lathe(k,[0xe98da2,0x7fc3b8,0xf0c25c][(i+j)%3]!,x,y,z,[[.1,0],[.16,.2],[.18,.22],[.12,.22]],12);orchid(k,x-.12,y+.18,z,c,lip,1.05+.12*(j%2),(i-2.5)*.08)}
  k.tube(0x8a5c40,.2,[[-1.9,.22,.75],[-.6,.3,.95],[.8,.24,.85],[1.95,.34,1.05]],9);for(let i=0;i<12;i++)k.ball(greens[i%4]!,-1.8+i*.33,.44,.86+.1*Math.sin(i),.2,.08,.16)
  for(let i=0;i<5;i++)orchid(k,-1.6+i*.78,.42,.9,hue[(i+3)%7]![0],hue[(i+3)%7]![1],.95,.2-i*.1)
  for(const x of [-2.1,2.1])crown(k,[0xe05f7a,0xf08d5a,0xb0508a],x,.05,.25,10,.7,.11,.85,.3)
 })
}
export function roses(k:Joiner,b:Bed){
 // Three curved terraces, dark red at the foot to apricot at the top.
 for(const [j,[r,c,d]] of ([[1,0xd42f4f,0xf0607f],[.72,0xff7f9f,0xffb3c8],[.42,0xffc07a,0xfff0dc]] as const).entries()){
  const w=b.w*r,dd=b.d*r;k.within(b.x,.34*j,b.z,{},()=>{
   k.loft(0xf4e8d4,[[0,w,dd],[.3,w,dd],[.34,w+.03,dd+.03],[.38,w-.02,dd-.02]],5)
   const n=Math.round((w+dd)*11);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=.86-.13*(i%2),x=w*q*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6,z=dd*q*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6;k.ball(greens[i%4]!,x,.42,z,.17,.13,.16);rose(k,i%3?c:d,x,.56+.03*(i%3),z,1.6)}
  })
 }
 k.within(b.x,1.02,b.z,{},()=>{k.pole(0x8a5c40,0,.55,0,.05,1);for(let i=0;i<34;i++){const v=1-(i+.5)/34*2,a=i*2.4,q=Math.sqrt(1-v*v);k.ball(greens[i%4]!,.4*q*Math.cos(a),1.25+.4*v,.4*q*Math.sin(a),.17);rose(k,[0xff9f7a,0xffd45c,0xfff0dc,0xff7f9f][i%4]!,.53*q*Math.cos(a),1.25+.53*v,.53*q*Math.sin(a),1.3)}})
}
export function rainforest(k:Joiner,b:Bed){
 k.stones(0x9aa08f,b.x,0,b.z+b.d-.35,b.w*2,.4,.7,1,.5,0x5f665c);k.box(0x3fb3cc,b.x,.4,b.z+.1,b.w*2-.3,.06,b.d*2-.45,undefined,0)
 k.within(b.x,0,b.z,{},()=>{
  // A cliff in steps for the water to fall down.
  for(const [x,y,z,w,h,d] of [[-1.35,.8,-.6,1.5,1.7,1],[1.35,.75,-.6,1.5,1.6,1],[0,1.15,-.85,1.7,2.4,.7],[-1.0,1.8,-.85,1.0,1.4,.6],[1.05,1.75,-.85,1.0,1.3,.6],[0,2.5,-.95,1.3,.6,.5]] as const)k.within(x,0,z,{},()=>k.loft([0x8a9488,0x7d8a82,0x99a093][Math.round(Math.abs(x*3))%3]!,[[y-h/2,w*.54,d*.6],[y,w*.5,d*.55],[y+h*.44,w*.44,d*.48],[y+h/2,w*.36,d*.38]] .map(([a,p,q])=>[a!,p!,q!] as const),3.5,(a,h2)=>1+.07*Math.sin(a*5+h2*4)))
  palm(k,-2.0,-.35,3.5,-.35,.95);palm(k,2.0,-.35,3.15,.35,.9)
  monstera(k,-1.75,.35,1.05);monstera(k,1.8,.35,1);crown(k,[0x3fa06a,0x6cbc54],-1.0,1.65,-.45,9,.75,.14,.7,.5);crown(k,[0x2f8266,0x7cc35a],1.05,1.6,-.45,9,.75,.14,.7,.5)
  // The great red flower everyone has heard about.
  for(let i=0;i<5;i++){const a=i*1.257+.3;k.ball(0xc8413a,1.0+.27*Math.cos(a),.5,.72+.2*Math.sin(a),.24,.08,.18,{ry:-a});for(let q=0;q<4;q++)k.ball(0xffd9b0,1.0+(.2+.05*q)*Math.cos(a+.2*(q%2)),.585,.72+(.15+.04*q)*Math.sin(a+.2*(q%2)),.025)}lathe(k,0x9c2f35,1.0,.5,.72,[[.12,0],[.17,.12],[.11,.14],[.08,.03],[0,.03]],16)
  for(let i=0;i<5;i++){const x=-1.5+i*.75,y=2.2+.18*Math.cos(i*2);k.tube(0x4f9a52,.02,[[x,3.1,-.6],[x+.1*Math.sin(i*3),2.7,-.45],[x,y,-.35]],5);for(let q=0;q<4;q++)k.within(x,y+.2*q,-.38,{ry:q*2.2},()=>leaf(k,greens[(q+i)%4]!,.3,.09,.1,.7))}
 })
}
