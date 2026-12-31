import type {Joiner} from '../parts/house-kit.ts'
import {topiaryPig} from './topiary.ts'
import {lathe} from '../plaza-gardens/plants.ts'
import {bead,petal,ring} from './parts.ts'
import {roseHead} from './heads.ts'
import {postAt} from '../../world/halls/layout.ts'
// Ornaments face +z, the way their buyer looked at them.
const white=0xfdf8ea,oak=0xb98357,stone=0xd8d2c4,green=0x5fa650
export const ornaments:readonly ((k:Joiner)=>void)[]=[
 k=>{lathe(k,0xb9ae9a,0,0,0,[[.3,0],[.3,.03],[.27,.05],[0,.055]],11);for(let i=0;i<5;i++)bead(k,0x86b85e,[.29*Math.cos(i*1.3),.02,.29*Math.sin(i*1.3)],.045,.6)},
 k=>{for(const y of [.2,.44])k.box(white,0,y,0,.76,.06,.035);for(let i=0;i<4;i++){const x=(i-1.5)*.19;k.box(white,x,.3,.03,.09,.58,.03);k.box(white,x,.6,.03,.064,.064,.03,{rz:Math.PI/4})}},
 k=>{for(const x of [-.46,.46]){for(const z of [-.17,.17])k.box(0x7d5238,x,.21,z,.07,.42,.07);k.box(0x7d5238,x,.62,-.21,.07,.5,.06,{rx:-.12});k.box(oak,x,.6,.02,.08,.05,.44)}for(let i=0;i<3;i++)k.box(oak,0,.44,-.15+i*.15,1.12,.05,.13);for(let i=0;i<2;i++)k.box(oak,0,.66+i*.16,-.215-i*.02,1.12,.12,.04,{rx:-.12})},
 k=>{lathe(k,0x4f6a5e,0,0,0,[[.16,0],[.16,.05],[.07,.1],[.045,.16],[.04,.95],[.1,.99],[.1,1.02],[0,1.02]],12);k.box(0xffe9a8,0,1.15,0,.17,.24,.17);for(const x of [-.095,.095])for(const z of [-.095,.095])k.box(0x4f6a5e,x,1.15,z,.025,.27,.025);k.cone(0x4f6a5e,0,1.36,0,.2,.16);bead(k,0xe8b14a,[0,1.46,0],.035)},
 k=>{lathe(k,stone,0,0,0,[[.24,0],[.22,.07],[.1,.12],[.08,.5],[.14,.58],[.38,.68],[.4,.75],[.35,.75],[.3,.69],[0,.66]],20);k.pole(0x7fcfe0,0,.71,0,.33,.02);for(const [x,z,c] of [[.33,.1,0x6fa8e0],[-.24,.24,0xff9a6a]] as const){k.ball(c,x,.84,z,.09,.085,.07);k.ball(c,x-Math.sign(x)*.06,.93,z,.06);k.cone(0xffc04a,x-Math.sign(x)*.13,.925,z,.02,.05,{rz:Math.sign(x)*Math.PI/2});for(const e of [-1,1])bead(k,0x3a2c2a,[x-Math.sign(x)*.1,.945,z+e*.035],.012);petal(k,c,[x+Math.sign(x)*.06,.84,z],.07,.13,{rz:-Math.sign(x)*1.3})}},
 k=>{for(const e of [-1,1]){k.box(white,e*postAt,.95,-.12,.06,1.9,.06);k.box(white,e*postAt,.95,.12,.06,1.9,.06);for(let i=0;i<6;i++)k.box(white,e*postAt,.25+i*.3,0,.035,.035,.24)}
  const arc=(z:number)=>Array.from({length:7},(_,i)=>{const a=Math.PI*(1-i/6);return [postAt*Math.cos(a),1.88+.42*Math.sin(a),z] as const});for(const z of [-.12,.12])k.tube(white,.032,arc(z),6)
  for(let i=0;i<22;i++){const t=i/21,side=t<.32?[-postAt,.2+t/.32*1.65]:t>.68?[postAt,.2+(1-t)/.32*1.65]:[postAt*Math.cos(Math.PI*(1-(t-.32)/.36)),1.88+.42*Math.sin(Math.PI*(t-.32)/.36)];const z=.15*(i%2?1:-1);bead(k,i%2?green:0x7cc35a,[side[0]!,side[1]!,z*.7],.13,.85);if(i%2)roseHead([0xff8fab,0xf0607f,0xfff0f2][i%3]!)(k,[side[0]!,side[1]!+.03,.2],.1,1)}},
 topiaryPig,
 k=>{k.stones(stone,0,0,0,1.34,.3,1.34,1,.32,0x9a9486);k.box(0x7fd0e2,0,.31,0,1.1,.03,1.1,undefined,0);lathe(k,stone,0,.26,0,[[.13,0],[.09,.12],[.08,.42],[.14,.48],[.4,.58],[.42,.64],[.37,.64],[0,.58]],20);k.pole(0x8fdcec,0,.88,0,.36,.02);lathe(k,stone,0,.86,0,[[.07,0],[.05,.22],[.12,.28],[0,.31]],14);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.tube(0xd4f5fb,.016,[[0,1.2,0],[.2*Math.cos(a),1.24,.2*Math.sin(a)],[.32*Math.cos(a),.9,.32*Math.sin(a)]],4)}for(let i=0;i<6;i++)ring(k,[0xff9fc0,0xffffff,0xffd45c][i%3]!,[.46*Math.cos(i*1.05+.3),.335,.46*Math.sin(i*1.05+.3)],5,.07,.08,1.2,i)}
]
