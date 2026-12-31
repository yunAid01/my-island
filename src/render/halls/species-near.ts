import {crown} from '../plaza-gardens/plants.ts'
import type {Recipe} from './models.ts'
import {bell,cup,daisy,iris,orchidHead,puff,roseHead,trumpet} from './heads.ts'
import {bead,petal,ring,shade,sprays,stem,trunk,tuft,type Spot} from './parts.ts'
// 꾸익섬, 용암섬, 하늘섬, 얼음섬: in the order of the catalogue.
const g=[0x57a552,0x6fbd5c,0x3f8f58] as const,ashen=[0x6d8a5a,0x5a7a52] as const,cool=[0x6fa88f,0x86bca0,0x5b9684] as const
const home:readonly Recipe[]=[
 (k,s,o)=>{tuft(k,g,6,.42*s,.085,1.2,.25);sprays(k,g[2],5,.62*s,.24*s,at=>cup(0xff8fb2,0xffd3df)(k,at,.23*s,o))},
 (k,s,o)=>{tuft(k,g,5,.3*s,.1,.8,.3);sprays(k,0x8a6a4a,6,.66*s,.27*s,at=>{ring(k,0x8a6a4a,at,4,.12*s,.13*s,1.1);if(o<.6)bead(k,g[1],at,.07*s,1.3);else for(let i=0;i<4;i++)bead(k,0xfffaf2,[at[0]+.06*s*Math.cos(i*1.6),at[1]+.06*s,at[2]+.06*s*Math.sin(i*1.6)],.085*s,1,true)})},
 (k,s,o)=>sprays(k,g[2],3,.92*s,.24*s,(at,i)=>{for(const e of [-1,1])petal(k,g[i%2]!,[at[0]*.6,at[1]*.5,at[2]*.6],.18*s,.3*s,{rz:-e*1.1});daisy(0xffc93c,0x7a4a2a,12,0xffe27a)(k,at,.21*s,o)},.026),
 (k,s,o)=>{tuft(k,[0x8aa04a,0xa0b455],6,.26*s,.05,.8,.3);sprays(k,0x9a8a3a,5,.46*s,.27*s,at=>k.within(at[0],at[1],at[2],{rx:.35,ry:at[0]*4},()=>{for(let i=0;i<4;i++)k.within(0,0,0,{ry:i*1.571+.785},()=>{for(const e of [-1,1])petal(k,o>.6?0xf0b52e:0xa9b04c,[0,.01,0],.17*s,.2*s,{rx:1.2,ry:e*.34},0xfff0a0)});bead(k,0xd8922a,[0,.02,0],.025*s)}),.014)},
 (k,s,o)=>{const ends=trunk(k,0x8a5a48,1.25*s,7,.46*s,.085,.1*s);for(const [j,e] of ends.entries()){bead(k,o<.6?(j%2?0x9cc77a:0xaed48a):j%2?0xffb3cb:0xffc8d9,e,.27*s,.78,true);if(o<.6){for(let i=0;i<7;i++)bead(k,0xff94b8,[e[0]+.25*s*Math.cos(i*2.4),e[1]+(.14-.04*i)*s,e[2]+.25*s*Math.sin(i*2.4)],.035*s);continue}
  for(let i=0;i<9;i++){const a=i*2.4+j,y=.9-i*.17,q=Math.sqrt(Math.max(.05,1-y*y));k.within(e[0]+.275*s*q*Math.cos(a),e[1]+.215*s*y,e[2]+.275*s*q*Math.sin(a),{ry:Math.PI/2-a},()=>k.within(0,0,0,{rx:Math.acos(y)},()=>{ring(k,i%2?0xfff0f5:0xff94b8,[0,0,0],5,.085*s,.09*s,1.15);bead(k,0xffd86a,[0,.012,0],.018*s)}))}}
  if(o>.6)for(let i=0;i<8;i++)petal(k,0xffc2d5,[.42*Math.cos(i*2.4)*(.5+.5*(i%2)),.1-.05*(i%2),.42*Math.sin(i*2.4)*(.5+.5*(i%2))],.07,.08,{rx:1.5,ry:i})}
]
const lava:readonly Recipe[]=[
 (k,s,o)=>{tuft(k,ashen,7,.28*s,.06,1,.3);sprays(k,ashen[1],6,.48*s,.25*s,at=>{ring(k,0xff8a2e,at,9,.09*s,.16*s,.25+1.0*o,0,0xffd23e);if(o>.6)ring(k,0xffb238,[at[0],at[1]+.02,at[2]],7,.08*s,.12*s,.65,.3,0xffe680);bead(k,0xb5432a,at,.05*s,.7)})},
 (k,s,o)=>{for(const [x,z,r,c] of [[0,0,.27,0x7f9a78],[-.22,.16,.15,0x95a87a],[.2,.18,.16,0x6f8a86],[.1,-.24,.14,0x9a8f8a]] as const){bead(k,0x4a4148,[x*s,.05,z*s],r*s*.9,.4);for(const [n,w,t,q] of [[8,.62,1.15,1],[7,.55,.8,.8],[5,.45,.4,.6]] as const)ring(k,shade(c,1.3-.3*q),[x*s,.08+.05*(1-q),z*s],n,r*s*w,r*s*1.15*q,t,q*4,0xf0b0a8)}if(o>.6)for(let i=0;i<3;i++){const at:Spot=[.05*i,.34*s+.05*i,.04*i-.04];stem(k,0xb96a5a,[0,.12,0],at,.012);ring(k,0xff7d5a,at,5,.06*s,.08*s,.8,i,0xffc09a)}},
 (k,s,o)=>{tuft(k,[0x6a5a52,0x7f4f4a],7,.36*s,.07,1.1,.35);sprays(k,0x8a3f3c,5,.62*s,.2*s,at=>{for(let j=0;j<6;j++)k.within(at[0],at[1]-.02,at[2],{ry:j*.52+.2},()=>{petal(k,o>.6?0xd8324a:0x9a3a48,[0,0,0],.12*s,.24*s*(.6+.4*o),{rz:(j%3-1)*.35,rx:.12},0xff7a4a)})})},
 (k,s,o)=>{tuft(k,ashen,6,.34*s,.07,1,.4);sprays(k,0x5a4a4a,4,.74*s,.23*s,at=>trumpet(0xc23a2e,0xffd24a,0xffa640)(k,at,.21*s,o),.024)},
 (k,s,o)=>{tuft(k,[0x7a4a3a,0x9a5a3a],7,.4*s,.08,.9,.4);k.tube(0x7a3a2a,.035,[[0,0,0],[.04,.45*s,0],[0,.78*s,.04]],6)
  for(let i=0;i<9;i++){const u=(i-4)/4,long=(.78-.24*Math.abs(u))*s*(.45+.55*o);k.within(0,.72*s,.02,{rz:-u*1.05*o,rx:-.18},()=>{petal(k,i%2?0xff7a2e:0xe8432e,[0,0,0],.2*s,long,{},0xffc83e);if(o>.6){petal(k,0xffd24a,[0,long*.62,.05],.13*s,.2*s);bead(k,0x3fb0a0,[0,long*.78,.13*s],.032*s,1.3)}})}
  bead(k,0xb5322a,[0,.74*s,.04],.11*s,1.1,true);for(const e of [-1,1])petal(k,0xff9a3a,[0,.6*s,0],.13*s,.4*s*o,{rz:-e*1.9},0xffd86a)}
]
const sky:readonly Recipe[]=[
 (k,s,o)=>{tuft(k,g,6,.34*s,.08,.9,.35);for(let i=0;i<3;i++){const a=i*2.1+.5,x=.2*s*Math.cos(a),z=.2*s*Math.sin(a),h=(.66+.1*i)*s;k.tube(g[2],.018,[[x*.2,0,z*.2],[x*.6,h*.75,z*.6],[x*1.2,h,z*1.2],[x*1.9,h*.88,z*1.9]],5)
  for(let j=0;j<3;j++){const q=.85+j*.5;bell(0x9fd0f2,0xe8f7ff)(k,[x*q,h*(.93-.05*j*j)-.13*s,z*q],.14*s,o)}}},
 (k,s)=>{const ends=trunk(k,0x7a6450,1.05*s,5,.36*s,.07,.32*s);for(const [i,e] of ends.entries())for(let j=0;j<2;j++){bead(k,[0x5f9a7a,0x74ae88,0x4f8a72][(i+j)%3]!,[e[0]+.09*s*(j*2-1)+.05*s,e[1]+.05*j,e[2]],(.25-.05*j)*s,.42,true)}for(let i=0;i<4;i++)bead(k,0x9a6a48,[ends[i+1]![0],ends[i+1]![1]-.1*s,ends[i+1]![2]],.04*s,1.4)},
 (k,s,o)=>{tuft(k,g,8,.34*s,.06,.55,.35);sprays(k,g[1],5,.6*s,.28*s,at=>puff(0xffffff)(k,at,.17*s,o),.013)},
 (k,s,o)=>{tuft(k,cool,8,.52*s,.055,1.3,.3);sprays(k,g[2],4,.74*s,.22*s,(at,i)=>iris([0xff8a8a,0xffb45c,0xffe06a,0x7fd08a,0x6fb4f0,0xa98cf0].slice(i%2).concat(0xff8a8a))(k,at,.19*s,o),.022)},
 (k,s,o)=>{tuft(k,[0x4f5f8a,0x5f7a9a],6,.42*s,.09,.7,.4);for(const e of [-1,1]){const zig:Spot[]=[[0,0,0],[e*.16*s,.26*s,.03],[e*.04*s,.42*s,.05],[e*.28*s,.68*s,.07],[e*.18*s,.88*s,.1]];for(let i=1;i<zig.length;i++)stem(k,0x5a5f8a,zig[i-1]!,zig[i]!,.018,0)
  for(const [i,p] of zig.slice(1).entries())orchidHead(i%2?0xffe04a:0x8a7af0,0xfff6b0,i%2?0xfff6b8:0xc9beff)(k,[p[0],p[1],p[2]+.03],(.17-.015*i)*s,o)}}
]
const ice:readonly Recipe[]=[
 (k,s,o)=>{tuft(k,cool,10,.36*s,.045,1.1,.3);sprays(k,0x8fbfc0,6,.46*s,.25*s,at=>{for(let i=0;i<6;i++)k.within(at[0],at[1],at[2],{rx:.4},()=>k.within(0,0,0,{rz:i*Math.PI/3},()=>{k.box(0xe8f8ff,0,.06*s*(.5+.5*o),0,.018,.12*s*(.5+.5*o),.018);if(o>.6)for(const e of [-1,1])k.box(0xc8ecfa,e*.022,.085*s,0,.012,.055*s,.012,{rz:-e*.8})}));bead(k,0x8fd0ee,at,.03*s)},.012)},
 (k,s)=>{k.pole(0x7a5a48,0,.12,0,.07,.28);for(let i=0;i<4;i++){const r=(.46-.09*i)*s,y=(.26+.27*i)*s;for(let j=0;j<9;j++)k.within(0,y,0,{ry:j*.698+i*.35},()=>{petal(k,i%2?0x5f9a8c:0x4f8a80,[0,.12*s,.02],.3*s,r*1.12,{rx:1.85});petal(k,0xf4fbff,[0,.15*s,.03],.2*s,r*.72,{rx:1.8})})}bead(k,0xf4fbff,[0,1.24*s,0],.09*s,1.5)},
 (k,s,o)=>{tuft(k,cool,8,.46*s,.045,1.3,.22);sprays(k,g[2],5,.56*s,.22*s,at=>k.within(at[0],at[1],at[2],{rx:.8,ry:Math.atan2(at[0],at[2])},()=>{ring(k,0xe4f6ff,[0,0,0],6,.12*s,.17*s,.2+1.15*o);ring(k,0xffd873,[0,.01,0],6,.075*s,.085*s,.25)}))},
 (k,s,o)=>{sprays(k,0x4f7a78,5,.62*s,.24*s,at=>{roseHead(0x4f8fe0,0xb8dcff)(k,at,.19*s,o);for(const e of [-1,1])petal(k,cool[0],[at[0]*.7,at[1]*.55,at[2]*.7],.14*s,.2*s,{rz:-e*1.1})});tuft(k,cool,5,.28*s,.1,.8,.4)},
 (k,s,o)=>{tuft(k,cool,7,.5*s,.1,1.2,.28);sprays(k,g[2],5,.76*s,.26*s,(at,i)=>cup([0x5fe0b8,0x7ab8ff,0xb48cf5,0xff9ad5,0x6ff0d0][i]!,[0xb08cff,0x8ff5d0,0xff9fe0,0xffe6a0,0x7ab0ff][i]!)(k,at,.22*s,o),.024);if(o>.6)crown(k,[0xd8f4ff],0,.06,0,5,.22,.05,.9,.4)}
]
export const homeward:readonly Recipe[]=[...home,...lava,...sky,...ice]
