import type * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {crown,greens,lathe,leaf,rocks} from './plants.ts'
import {bed,type Bed} from './room-kit.ts'

// The corners between the glass houses.
export function beetleRing(k:Joiner,b:Bed){
 bed(k,b,0xc9975a,0xd9b98a,.28,0x8a6a48)
 k.within(b.x,.28,b.z,{},()=>{
  // The log they wrestle on, growth rings and all, with jelly for the winner.
  k.pole(0x8a5c3a,0,.36,.1,.42,2.9,{rz:Math.PI/2});for(let i=0;i<9;i++)k.pole(0x75492c,0,.36+.36*Math.cos(i*.7),.1+.36*Math.sin(i*.7),.08,2.8,{rz:Math.PI/2})
  for(const e of [-1,1])for(const [r,c] of [[.38,0xe6bd82],[.26,0xc98f55],[.14,0xe6bd82]] as const)k.pole(c,e*(1.46+.02*(.5-r)),.36,.1,r,.06,{rz:Math.PI/2})
  for(const [x,c] of [[-1.75,0xff8f5a],[1.75,0xffd04f]] as const){lathe(k,0xfff4dc,x,.02,.85,[[.12,0],[.22,.16],[.2,.18],[0,.12]],14);k.ball(c,x,.19,.85,.17,.09,.17)}
  for(const s of [-1,1]){k.pole(0x8a5c40,s*1.75,.75,-.85,.05,1.5);k.ball(0xe4473f,s*1.75,1.55,-.85,.1)}
  for(let i=0;i<9;i++){const x=-1.6+i*.4;k.cone([0xe4473f,0xffd04f,0x5fae55][i%3]!,x,1.22-.08*Math.sin((i+.5)/9*Math.PI),-.85,.13,.26,{rx:Math.PI})}
  rocks(k,[[-1.2,-.7,.2],[1.1,-.75,.24]],0xa89a86)
  for(let i=0;i<7;i++)crown(k,greens,-1.8+i*.6,.02,-1.05,6,.42,.07,.8,.4)
 })
}
function beetle(root:T.Object3D,stag:boolean){
 const k=joiner(stag?5:6),shell=stag?0x3a2f4a:0x7a3b22,dark=stag?0x241d30:0x4a2414
 k.ball(shell,0,.2,-.16,.27,.2,.36);k.ball(dark,0,.2,.2,.22,.17,.17);k.ball(shell,0,.18,.38,.13,.11,.12);k.box(dark,0,.395,-.2,.02,.02,.55)
 for(const e of [-1,1]){k.ball(0xffffff,e*.11,.23,.44,.045);k.ball(0x1c1622,e*.12,.23,.475,.028);for(let i=0;i<3;i++)k.tube(dark,.028,[[e*.18,.14,.18-i*.2],[e*.38,.2,.2-i*.24],[e*.46,.0,.24-i*.3]],5)}
 if(stag)for(const e of [-1,1]){k.tube(dark,.035,[[e*.07,.2,.48],[e*.24,.24,.64],[e*.2,.26,.82],[e*.07,.27,.9]],6);k.ball(dark,e*.13,.25,.7,.05)}
 else{k.tube(dark,.045,[[0,.24,.46],[0,.34,.68],[0,.55,.82]],7);for(const e of [-1,1])k.tube(dark,.03,[[0,.52,.8],[e*.1,.64,.85]],5);k.tube(dark,.035,[[0,.33,.22],[0,.45,.36],[0,.47,.46]],6)}
 const g=group(root);g.add(k.bake('wrestling-beetle'));g.scale.setScalar(1.45);return g
}
export function wrestlers(root:T.Object3D,b:Bed){
 const one=beetle(root,false),two=beetle(root,true)
 return (t:number)=>{const push=.16*Math.sin(t*.9)+.05*Math.sin(t*5),shove=.05*Math.sin(t*7)
  one.position.set(b.x-.82+push,1.04,b.z+.1);one.rotation.set(-.1-shove,Math.PI/2,0);two.position.set(b.x+.95+push,1.04,b.z+.1);two.rotation.set(-.1+shove,-Math.PI/2,0)}
}
export function antHill(k:Joiner,b:Bed){
 k.within(b.x,0,b.z,{},()=>{
  const w=b.w,z=b.d-.12
  k.box(0x8a5c40,0,.13,0,w*2,.26,b.d*2);k.box(0xb47a4a,0,1.45,-.1,w*2-.2,2.4,b.d*2-.35,undefined,.1);k.box(0x7fbf5a,0,2.7,-.1,w*2-.12,.16,b.d*2-.28,undefined,.06)
  for(const e of [-1,1])k.box(0xe0a03a,e*(w-.06),1.5,0,.14,2.6,b.d*2-.1)
  const rooms=[[-1.35,2.15,.4,.24],[.2,2.1,.42,.24],[1.4,1.95,.38,.24],[-1.2,1.35,.46,.28],[.45,1.3,.5,.28],[1.45,1.1,.34,.24],[-.25,.62,.72,.28]] as const,cut=.545
  for(const [x,y,rx,ry] of rooms){k.ball(0x6b4228,x,y,cut-.04,rx+.06,ry+.06,.07);k.ball(0x4a2b1a,x,y,cut,rx,ry,.06)}
  for(const [i,j] of [[0,1],[1,2],[0,3],[1,4],[2,5],[3,6],[4,6],[4,5]] as const)k.tube(0x4a2b1a,.075,[[rooms[i]![0],rooms[i]![1],cut-.02],[(rooms[i]![0]+rooms[j]![0])/2+.08,(rooms[i]![1]+rooms[j]![1])/2,cut],[rooms[j]![0],rooms[j]![1],cut-.02]],6);k.tube(0x4a2b1a,.08,[[.2,2.15,cut-.02],[.1,2.5,cut-.02],[.15,2.74,cut-.1]],6)
  const ant=(x:number,y:number,s=1,c=0x9a3f2a)=>{for(const [dx,r] of [[-.1,.065],[0,.045],[.09,.055]] as const)k.ball(c,x+dx*s,y,z-.02,r*s);for(const e of [-1,0,1])k.tube(0x5a2418,.01*s,[[x+e*.05*s,y,z],[x+e*.09*s,y-.09*s,z+.03]],4);for(const e of [.02,.06])k.tube(0x5a2418,.009*s,[[x+.12*s,y+.03*s,z],[x+(.13+e)*s,y+.12*s,z]],4);k.ball(0xffffff,x+.12*s,y+.015*s,z+.04*s,.02*s)}
  // Pantry, nursery, a biscuit on its way down, and the queen at the bottom.
  for(let i=0;i<7;i++)k.ball([0xffd45c,0xe4473f,0xf0a050][i%3]!,-1.58+i*.08,2.02+.07*(i%2),z,.06);ant(-1.2,2.24);ant(.1,2.05);ant(.45,2.12,.9)
  for(let i=0;i<6;i++)k.ball(0xfff6e4,-1.45+.1*i,1.22+.05*(i%2),z,.045,.07,.045);ant(-1.05,1.42)
  k.pole(0xe8b96a,.45,1.4,z,.13,.05,{rx:Math.PI/2});for(let i=0;i<4;i++)k.ball(0x6b4026,.4+.05*i,1.37+.05*(i%2),z+.03,.018);ant(.3,1.2);ant(.62,1.2);ant(1.45,1.05);ant(1.35,1.9)
  ant(-.3,.6,2.1,0xb5482e);for(let i=0;i<3;i++)k.cone(0xffd23f,-.17+.055*i,.79,z,.035,.1);ant(-.75,.52,.8);ant(.25,.52,.8)
  for(let i=0;i<10;i++){const x=-1.8+i*.4;crown(k,greens,x,2.76,-.1+.2*(i%2),5,.32,.05,.8,.35)}for(let i=0;i<4;i++)ant(-.9+i*.32,2.86,.9);k.ball(0xe4473f,1.35,2.94,0,.2,.16,.2);k.ball(0xfff6e4,1.35,2.82,0,.1,.14,.1)
 })
}
export function hiding(k:Joiner,b:Bed){
 bed(k,b,0x5a7a3f,0xb9a27a,.32,0x6b5a3c)
 k.within(b.x,.32,b.z,{},()=>{
  k.tube(0x7a5238,.13,[[-2.1,0,-.4],[-1.1,.85,-.3],[.3,1.15,-.25],[1.9,1.75,-.4]],8);k.tube(0x7a5238,.08,[[.2,1.12,-.25],[.8,.75,.1],[1.7,.72,.3]],7)
  for(let i=0;i<20;i++){const t=i/19;k.within(-1.8+t*3.6,.45+1.25*t+.18*Math.sin(i*2),-.35+.25*Math.cos(i*2),{ry:i*2.1,rz:.2*Math.sin(i)},()=>leaf(k,greens[i%4]!,.62,.18,.35,.4))}
  for(let i=0;i<8;i++)crown(k,greens,-2+i*.56,.02,.75+.2*(i%2),6,.55,.09,.85,.4)
  // A leaf insect, two stick insects, a mantis: look for the eyes.
  k.within(.95,.98,.18,{ry:.4},()=>{leaf(k,0x9fdc6a,.66,.24,.12,.1);k.ball(0x8fce5a,0,.07,-.06,.09);for(const e of [-1,1])k.ball(0x2c2a22,e*.05,.12,-.1,.024)})
  for(const [x,y,z,r] of [[-1.35,.98,-.05,.55],[1.35,1.85,-.2,.3]] as const)k.within(x,y,z,{rz:r},()=>{k.pole(0xb08a5a,0,0,0,.032,1.05,{rz:Math.PI/2});k.ball(0xb08a5a,.55,0,0,.055);k.ball(0x231b16,.58,.025,.04,.018);for(let i=0;i<3;i++)for(const e of [-1,1])k.tube(0x9a744a,.012,[[-.25+i*.27,0,0],[-.3+i*.3,.13,e*.16],[-.34+i*.33,-.14,e*.24]],4)})
  k.within(-.25,1.3,-.05,{ry:-.3},()=>{k.ball(0x8fd65a,-.16,.02,0,.27,.08,.09,{rz:-.25});k.tube(0x8fd65a,.045,[[0,.06,0],[.14,.26,0],[.18,.42,0]],6);k.ball(0xa9e66f,.2,.48,.0,.09,.075,.11);for(const e of [-1,1]){k.ball(0xfffbe0,.23,.52,e*.09,.045);k.ball(0x2c2a22,.26,.525,e*.105,.022);k.tube(0x7cc34a,.026,[[.14,.3,e*.05],[.36,.26,e*.09],[.3,.45,e*.09]],5)}})
  k.pole(0x8a5c40,2.1,.5,.95,.035,1.0);k.box(0xfff6df,2.1,1.0,.98,.44,.44,.05);k.ball(0x7fcfe6,2.08,1.02,1.01,.11,.11,.02);k.tube(0xe4473f,.02,[[2.15,.94,1.02],[2.24,.84,1.02]],4)
 })
}
const wing=(k:Joiner,e:number,colors:readonly number[])=>{
 for(const [cx,cy,r,h,tilt] of [[1.18,2.42,1.12,.62,.55],[.86,1.18,.8,.48,-.62]] as const){
  k.ball(0x3a2c4a,e*cx,cy,0,r+.09,h+.09,.05,{rz:e*tilt});k.ball(colors[0]!,e*cx,cy,.035,r,h,.05,{rz:e*tilt})
  for(let i=0;i<7;i++){const a=(i/6-.5)*2.5,p=.66*r*Math.cos(a),q=.66*h*Math.sin(a),co=Math.cos(tilt),si=Math.sin(tilt),x=cx+p*co-q*si,y=cy+p*si+q*co;k.ball(colors[1+i%3]!,e*x,y,.075,.2*r/.9,.12,.03,{rz:e*(a+tilt)});k.ball(0xffffff,e*(cx+1.34*(x-cx)),cy+1.34*(y-cy),.08,.05,.05,.02)}
  k.ball(0x3a2c4a,e*(cx+.02),cy,.085,.2,.2,.02);k.ball(0xfff3b0,e*(cx+.02),cy,.1,.13,.13,.02)}
}
export function wingWall(k:Joiner,b:Bed){
 k.within(b.x,0,b.z,{},()=>{
  k.box(0xb98357,0,.13,0,b.w*2,.26,b.d*2);k.box(0xfff2d8,0,1.75,-b.d+.12,b.w*2-.1,3.1,.18,undefined,.06);for(const e of [-1,1])k.box(0xe0a03a,e*(b.w-.08),1.75,-b.d+.14,.16,3.3,.26);k.box(0xe0a03a,0,3.35,-b.d+.14,b.w*2+.1,.18,.28)
  k.within(0,.1,-b.d+.24,{},()=>{wing(k,-1,[0xff9e4a,0xffd45c,0xff6f7d,0xfff0a8]);wing(k,1,[0x5fa8f5,0x9fe0ff,0xb79af0,0xffffff])})
  for(const e of [-1,1]){lathe(k,0xffd45c,e*.42,.27,.15,[[.26,0],[0,.02]],20);k.ball(0xe4473f,e*.42,.29,.1,.07,.012,.12)}
  for(let i=0;i<11;i++){const x=-2.2+i*.44;k.ball(greens[i%4]!,x,3.46,-b.d+.25,.2,.1,.12);k.ball([0xff8fab,0xffffff,0xffd34f][i%3]!,x+.1,3.52,-b.d+.33,.09,.08,.07)}
  // A camera on its stand, ready.
  for(const a of [0,2.1,4.2])k.tube(0x6b4a36,.03,[[2.05,1.0,.35],[2.05+.26*Math.cos(a),.27,.35+.2*Math.sin(a)]],5);k.box(0x3f4a5f,2.05,1.13,.35,.36,.26,.22);k.pole(0x9fd8f0,2.05,1.13,.22,.09,.1,{rx:Math.PI/2})
 })
}
export function cocoons(k:Joiner,b:Bed){
 bed(k,b,0x7fae5f,0xe6cfa6,.26,0x9a7f58)
 k.within(b.x,.26,b.z,{},()=>{
  for(const s of [-1,1])k.tube(0x8a5c40,.08,[[s*1.7,0,-.3],[s*1.72,1.1,-.3],[s*1.5,2.0,-.3]],7);k.tube(0x8a5c40,.075,[[-1.5,2.0,-.3],[-.5,2.14,-.3],[.5,2.1,-.3],[1.5,2.0,-.3]],7)
  const pupa=(x:number,c:number,d:number,s:number,gold=false)=>{k.pole(0xe8dcc0,x,1.93,-.3,.012,.24);k.ball(c,x,1.6,-.3,.15*s,.28*s,.15*s);k.cone(c,x,1.29,-.3,.1*s,.26*s,{rx:Math.PI});for(let i=0;i<4;i++)k.ball(d,x,1.72-.11*i,-.3,(.155-.012*i)*s,.018,(.155-.012*i)*s);if(gold)for(let i=0;i<8;i++)k.ball(0xffd23f,x+.145*s*Math.cos(i*.785),1.72,-.3+.145*s*Math.sin(i*.785),.022)}
  // Egg, caterpillar, chrysalis, butterfly, left to right.
  for(let i=0;i<5;i++)k.ball(0xfff6d8,-1.42+.07*(i%3),1.62+.05*(i%2),-.12,.035);k.within(-1.3,1.55,-.2,{ry:.5},()=>leaf(k,0x6fbf55,.5,.18,.2,.2))
  for(let i=0;i<6;i++)k.ball(i%2?0xffe07a:0x7cc35a,-.98+.1*i,2.24+.05*Math.sin(i*1.8),-.3,.085);k.ball(0x4f9a48,-.36,2.28,-.3,.1);for(const e of [-1,1])k.ball(0x2c2a22,-.29,2.31,-.3+e*.05,.02)
  pupa(-.55,0x8fd06a,0x6fb352,1.15);pupa(.05,0x8fe0a8,0x5fbf8a,1.25,true);pupa(.62,0xc98f55,0xa86f3c,1.05)
  k.within(1.2,1.62,-.18,{},()=>{k.ball(0x3a2c36,0,0,0,.035,.2,.035);for(const e of [-1,1]){k.ball(0x3a2c36,e*.23,.1,0,.23,.17,.02,{rz:e*.5});k.ball(0xff9e24,e*.23,.1,.015,.18,.125,.02,{rz:e*.5});k.ball(0x3a2c36,e*.17,-.14,0,.17,.13,.02,{rz:-e*.5});k.ball(0xffc04a,e*.17,-.14,.015,.125,.09,.02,{rz:-e*.5})}})
  for(let i=0;i<9;i++)crown(k,greens,-1.7+i*.43,.02,.35+.35*(i%2),6,.45,.08,.85,.4);for(let i=0;i<7;i++)k.ball([0xffffff,0xffb3c8,0xffd45c][i%3]!,-1.5+i*.5,.38,.75,.075,.06,.075)
 })
}
export function dewWeb(k:Joiner,b:Bed){
 bed(k,b,0x4f6a5a,0xb9c4c0,.26,0x6f7f7a)
 k.within(b.x,.26,b.z,{},()=>{
  for(const s of [-1,1])k.tube(0x6b4a3a,.1,[[s*1.75,0,-.35],[s*1.6,1.2,-.35],[s*1.15,2.3,-.35]],8);k.tube(0x6b4a3a,.08,[[-1.15,2.3,-.35],[0,2.52,-.35],[1.15,2.3,-.35]],7)
  const cx=0,cy=1.32,n=12,end=Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [cx+1.35*Math.cos(a),cy+1.05*Math.sin(a)] as const})
  for(const [x,y] of end)k.tube(0xf4fbff,.011,[[cx,cy,-.3],[x,y,-.3]],4)
  for(let r=1;r<=6;r++)for(let i=0;i<n;i++){const u=r/6.4,[ax,ay]=end[i]!,[bx,by]=end[(i+1)%n]!,p=(x:number,y:number,q:number)=>[cx+(x-cx)*u*q,cy+(y-cy)*u*q,-.3] as const;k.tube(0xf4fbff,.008,[p(ax,ay,1),p((ax+bx)/2,(ay+by)/2,.93),p(bx,by,1)],3);if((i+r)%2){const [x,y]=p(ax,ay,1);k.ball(0xbfeaff,x,y,-.27,.035+.008*(i%3))}}
  // The guest herself, in a striped jumper.
  k.ball(0x7a62c8,.32,1.66,-.2,.19,.17,.15);for(const j of [-.05,.05])k.ball(0xffd45c,.32,1.66+j,-.19,.185,.022,.15);k.ball(0x8f78dc,.3,1.44,-.17,.115);for(const e of [-1,1]){k.ball(0xffffff,.3+e*.045,1.46,-.07,.036);k.ball(0x231b2c,.3+e*.045,1.455,-.04,.02);for(let i=0;i<4;i++)k.tube(0x5a48a0,.016,[[.31+e*.1,1.55,-.2],[.31+e*(.3+.03*i),1.72-.13*i,-.14],[.31+e*(.4-.02*i),1.55-.17*i,-.27]],4)}
  for(let i=0;i<8;i++)crown(k,[0x4f8f72,0x6fae86],-1.75+i*.5,.02,.35+.3*(i%2),6,.5,.07,.8,.45);rocks(k,[[-.9,.35,.2],[1.05,.3,.24]],0x8f9a94)
 })
}
