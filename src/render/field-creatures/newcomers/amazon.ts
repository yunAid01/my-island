import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides} from '../../monsters/monster-species.ts'
import {brows,curl,eyes,legs,pair,skull,smile,solo,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,leaf=0x4f9a4c,dark=0x2f6b45,bloom=0xe8517a
const rainbow=[0xf0605a,0xf5a742,0xf4de5a,0x4fb9c9,0x8a6ed0] as const
export const amazon={
 chameleon:{y:.36,rate:3.2,
  torso:p=>{
   hide(p,[[-.56,0,.02,.02],[-.42,.17,-.13,.17],[-.12,.25,-.2,.32],[.18,.23,-.19,.29],[.38,.17,-.12,.17],[.5,0,.03,.03]],0x5cb56a,0xe6f0a6)
   rainbow.forEach((c,i)=>{const z=.24-i*.14,k=1-.09*(i-1.7)**2;for(const s of sides)p.stroke(c,[[s*.05,.31*k,z,.03],[s*.2*k,.19*k,z-.02,.034],[s*.255*k,.02,z-.03,.012]],c,6)})
   for(let i=0;i<7;i++)p.part('plume',rainbow[i%5]!,0,.33-.018*(i-3)**2,.34-i*.12,.035,.08,.07,0,-.3)
  },
  head:{at:[0,.13,.5],scale:1.12,draw:p=>{
   skull(p,.2,.17,.3,0x5cb56a,0xe6f0a6,.5);p.part('cheeks',dark,0,.14,-.13,.1,.13,.15,0,-.5);for(let i=0;i<3;i++)p.part('plume',0xf5a742,0,.19+.045*i,-.03-.07*i,.03,.06,.05,0,-.6)
   for(const s of sides)p.part('cheeks',0x7fcf7c,s*.155,.065,.1,.105,.105,.105)
   p.stroke(ink,[[-.15,-.03,.2,.006],[-.07,-.075,.295,.01],[0,-.075,.325,.01],[.07,-.075,.295,.01],[.15,-.03,.2,.006]],ink,5)
  },eyes:p=>eyes(p,.175,.07,.165,.066,0xf5a742,.5)},
  joints:[...legs([[.17,.24],[.17,-.26]],.26,.055,0x4a9d5a,0x7fcf7c,0xf4de5a),
   solo('tail','tail',[0,.02,-.48],p=>p.stroke(0x5cb56a,[[0,0,.05,.1],...curl(1.35,.25,.045,.085,.022,(a,r)=>[0,.1+r*sin(a-1.2)+.0,-.3-r*cos(a-1.2)],15)],0xf5a742,8))]},
 chomper:{y:.3,rate:3.6,sway:.05,
  torso:p=>{
   p.stroke(leaf,[[0,-.14,0,.11],[.05,.1,-.08,.085],[-.02,.34,-.06,.08],[0,.52,.06,.1]],0x76bd58,9)
   for(let i=0;i<4;i++)p.part('claw',dark,.09*sin(i*2),.02+.12*i,-.09+.05*cos(i*2),.022,.05,.022,0,1.2)
  },
  head:{at:[0,.55,.08],scale:1.1,draw:p=>{
   hide(p,[[-.24,0,-.02,-.02],[-.12,.27,-.18,.0],[.08,.35,-.2,.0],[.28,.3,-.17,.0],[.42,.14,-.1,0],[.46,0,-.03,-.03]],leaf,0x76bd58)
   p.part('bead',bloom,0,.0,.1,.29,.035,.28);p.stroke(0xff9db0,[[0,.03,.05,.07],[0,.05,.25,.075],[.02,.0,.43,.05],[.03,-.08,.48,.02]],0xff9db0,8)
   for(let i=0;i<9;i++){const a=(i-4)*.36;p.part('claw',ivory,.3*sin(a),.045,.1+.29*cos(a),.025,.06,.025)}
  },eyes:p=>eyes(p,.15,.3,.19,.078,0xf5c542)},
  joints:[solo('jaw','jaw',[0,.03,-.17],p=>{
    hide(p,[[-.05,0,.02,.02],[.06,.27,0,.19],[.26,.35,.0,.27],[.45,.3,.0,.21],[.59,.14,0,.12],[.63,0,.04,.04]],bloom,0xffa3b8)
    for(let i=0;i<9;i++){const a=(i-4)*.36;p.part('claw',ivory,.3*sin(a),-.03,.28+.28*cos(a),.026,.065,.026,PI)}
    for(let i=0;i<6;i++)p.part('bead',0xffd2dc,.2*sin(i*2.4),.2+.03*cos(i),.2+.05*i-.04,.035,.028,.035)
    for(const s of sides)p.part('cheeks',bloom,s*.15,.23,.27,.11,.1,.1)
   },'head'),
   ...pair('leaf','arm',[.06,.1,.02],(p,s)=>{vane(p,leaf,0x9bd366,[0,0,0],[s*.52,.16,.16],.15,.1,true);vane(p,dark,leaf,[0,-.04,-.05],[s*.44,.02,-.22],.12,.08,true)}),
   solo('bulb','still',[0,0,0],p=>{
    upright(p,[[0,.2,.2],[.06,.3,.3],[.17,.27,.27],[.28,.14,.14],[.32,0,0]],0x8c5f3c,0xa87648)
    for(let i=0;i<8;i++){const a=i*PI/4+.2;vane(p,i%2?leaf:dark,0x9bd366,[.12*cos(a),.24,.12*sin(a)],[.52*cos(a),.07,.52*sin(a)],.12,.1,true)}
   },'ground')]},
 stagbug:{y:0,air:true,rate:15,rough:.42,
  torso:p=>{
   hide(p,[[-.6,0,.02,.02],[-.45,.24,-.13,.13],[-.1,.33,-.18,.18],[.14,.3,-.17,.17],[.32,.22,-.12,.14],[.42,0,0,0]],0x4a3a2c,0x7a5a34)
   p.part('cheeks',0xe0a32e,0,.08,.17,.29,.16,.2);p.part('bead',0xffe08a,.1,.2,.2,.06,.03,.08)
   for(const s of sides)for(let i=0;i<3;i++)p.stroke(0x3a2c24,[[s*.17,-.1,.2-i*.2,.035],[s*.34,-.16,.22-i*.24,.03],[s*.36,-.33,.2-i*.28,.022],[s*.43,-.4,.22-i*.28,.004]],gold,6)
  },
  head:{at:[0,.02,.42],scale:1.05,draw:p=>{
   skull(p,.21,.14,.19,0xc98a24,0x7a5a34,.7,.75);smile(p,-.06,.195,.05)
   for(const s of sides){p.stroke(gold,[[s*.11,.03,.13,.062],[s*.26,.12,.3,.055],[s*.24,.19,.5,.042],[s*.09,.22,.62,.004]],0xfff0b0,8);p.stroke(gold,[[s*.25,.15,.38,.036],[s*.14,.18,.42,.004]],0xfff0b0,6)}
  },eyes:p=>eyes(p,.14,.045,.12,.062,0x63c06a,.5)},
  joints:[...pair('cover','wing',[.09,.15,.05],(p,s)=>{p.part('cheeks',0xe0a32e,s*.22,.1,-.22,.17,.075,.34,s*.45,.0,s*.4);p.stroke(0xffe08a,[[s*.13,.11,.0,.02],[s*.24,.18,-.2,.022],[s*.33,.17,-.42,.004]],0xffe08a,5)}),
   ...pair('gauze','wing',[.08,.1,-.02],(p,s)=>{vane(p,0xffeec4,0xfff8e4,[0,0,0],[s*.86,.14,-.2],.16,.05,true);vane(p,0xf5dca0,0xfff8e4,[0,0,-.05],[s*.62,.04,-.5],.14,.05,true)})]},
 gorilla:{y:.44,rate:3,
  torso:p=>{
   upright(p,[[-.12,0,0],[-.08,.28,.25],[.12,.38,.34],[.38,.47,.38,.03],[.62,.46,.36,.07],[.78,.28,.24,.09],[.84,0,0,.09]],0x47454f,0x84757a,.55)
   for(let i=0;i<13;i++){const a=2+i*.19,y=.3+.13*(i%4);p.part('bead',i%3?0x5f9e4b:0x86bd58,.4*sin(a),y+.13,.3*cos(a)-.02,.15,.12,.12)}
   for(const s of sides)p.part('cheeks',0x5f9e4b,s*.34,.72,-.04,.19,.12,.2)
   vane(p,0x86bd58,0xc7e082,[0,.76,-.18],[.12,.98,-.34],.09);for(let i=0;i<5;i++){const a=i*PI*2/5;p.part('bead',0xf6a3bf,-.33+.05*cos(a),.85,-.03+.05*sin(a),.035,.02,.035)}p.part('bead',gold,-.33,.865,-.03,.026,.022,.026)
  },
  head:{at:[0,.86,.24],scale:1.18,draw:p=>{
   skull(p,.25,.21,.19,0x47454f,0x47454f,.7);p.part('cheeks',0x47454f,0,.2,-.06,.17,.14,.17);p.part('cheeks',0xa8959a,0,.02,.14,.2,.12,.09);p.part('cheeks',0xa8959a,0,-.1,.17,.175,.1,.12)
   for(const s of sides){p.part('bead',ink,s*.035,-.04,.285,.022,.016,.012);p.part('bead',0xa8959a,s*.265,.02,-.0,.06,.075,.04);p.stroke(ivory,[[s*.07,-.12,.27,.02],[s*.072,-.08,.295,.003]],ivory,6)}
   brows(p,0x2f2d36,.1,.125,.2,.1,.035);p.stroke(ink,[[-.11,-.115,.24,.006],[0,-.13,.292,.011],[.11,-.115,.24,.006]],ink,5)
  },eyes:p=>eyes(p,.095,.04,.205,.056,0xf5a742)},
  joints:[...legs([[.22,-.02]],.32,.13,0x3a3842,0x84757a,0x84757a,true),
   ...pair('arm','arm',[.44,.62,.06],(p,s)=>{
    p.stroke(0x47454f,[[0,.02,0,.17],[s*.15,-.2,.06,.15],[s*.17,-.48,.16,.135],[s*.12,-.72,.24,.13]],0x3a3842,10);p.part('cheeks',0x84757a,s*.12,-.8,.27,.16,.13,.16)
    for(let i=0;i<4;i++)p.part('bead',0x6b5e63,s*.12+(i-1.5)*.072,-.83,.4,.042,.06,.045);for(let i=0;i<3;i++)p.part('bead',0x5f9e4b,s*(.17+.05*i),-.05-.16*i,-.04,.1,.09,.09)
   })]}
} satisfies Record<string,Plan>
