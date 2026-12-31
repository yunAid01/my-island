import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {ink,ivory,sides,white} from '../../monsters/monster-species.ts'
import type {Sculpture} from '../../monsters/monster-sculpt.ts'
import {brows,eyes,legs,pair,skull,smile,solo,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,frost=0xbfe9fb,deep=0x4f8fc4,red=0xd9473f
const scarf=(p:Sculpture,y:number,r:number)=>{
 p.stroke(red,Array.from({length:13},(_,i)=>[r*sin(i*PI/6),y+.015*cos(i*PI/3),r*cos(i*PI/6),.055] as [number,number,number,number]),red,8)
 p.stroke(red,[[.1,y-.02,r*.96,.05],[.17,y-.15,r*1.06,.05],[.2,y-.3,r*1.0,.045]],ivory,7)
}
export const ice={
 penguin:{y:.2,rate:4.4,sway:.03,
  torso:p=>{
   upright(p,[[0,0,0],[.04,.24,.22],[.2,.33,.3],[.45,.32,.29],[.65,.24,.22],[.78,.15,.14],[.84,0,0]],0x35507d,white,.5)
   scarf(p,.66,.25)
  },
  head:{at:[0,.86,.03],scale:1.12,draw:p=>{
   skull(p,.235,.2,.2,0x35507d,0x35507d,.7)
   for(const s of sides)p.part('cheeks',white,s*.095,-.03,.125,.115,.13,.09)
   p.stroke(0xff9a32,[[0,-.045,.18,.062],[0,-.055,.27,.042],[0,-.075,.345,.004]],0xe97722,8)
   for(const s of sides)p.part('bead',0xffa7a0,s*.18,-.085,.15,.04,.024,.02)
   p.stroke(0x35507d,[[0,.17,0,.03],[.02,.27,-.03,.022],[.07,.31,-.07,.003]],deep,6)
  },eyes:p=>eyes(p,.1,.02,.212,.062,deep,.2)},
  joints:[...pair('flipper','arm',[.3,.52,.02],(p,s)=>{p.stroke(0x35507d,[[0,.02,0,.07],[s*.12,-.12,.05,.075],[s*.19,-.28,.1,.012]],deep,8)}),
   solo('sled','still',[0,0,0],p=>{
    for(const s of sides){
     p.stroke(red,[[s*.27,.05,-.6,.035],[s*.27,.035,-.2,.035],[s*.27,.035,.35,.035],[s*.27,.12,.6,.035],[s*.27,.3,.62,.035],[s*.27,.34,.5,.03]],red,7)
     for(const z of [-.4,.05,.4])p.stroke(0x9c6238,[[s*.27,.05,z,.03],[s*.25,.19,z,.03]],0x9c6238,6)
     p.part('bead',0xff9a32,s*.13,.25,.27,.11,.05,.16)
    }
    for(let i=0;i<4;i++)p.stroke(i%2?0xc98a52:0xdca46a,[[-.25+i*.165,.2,-.6,.05],[-.25+i*.165,.2,0,.055],[-.25+i*.165,.2,.52,.05]],0xc98a52,6)
   },'ground')]},
 snowman:{y:.52,rate:3,sway:.03,
  torso:p=>{
   upright(p,[[-.16,.2,.2],[-.06,.32,.31],[.1,.36,.35],[.26,.3,.29],[.36,.16,.16],[.38,0,0]],0xf5fbff,0xf5fbff)
   for(let i=0;i<3;i++)p.part('rock',ink,0,.22-.12*i,.31+.03*sin(i*1.6),.034,.034,.03);scarf(p,.36,.24)
  },
  head:{at:[0,.58,0],scale:1.05,draw:p=>{
   p.part('bead',0xf5fbff,0,0,0,.3,.275,.285);p.stroke(0xff8a2e,[[0,-.02,.26,.055],[0,-.03,.4,.036],[.01,-.02,.54,.003]],0xe9701c,8)
   brows(p,0x5b4636,.13,.15,.24,.11,.06);for(let i=-2;i<=2;i++)p.part('rock',ink,i*.05,-.14+.012*i*i,.245-.008*i*i,.019,.019,.016)
   upright(p,[[.2,.0,.0],[.2,.24,.24],[.235,.24,.24],[.24,.17,.17],[.5,.2,.2],[.51,.17,.17],[.46,0,0]],0x6f86a8,0x6f86a8);p.stroke(red,Array.from({length:9},(_,i)=>[.18*sin(i*PI/4),.28,.18*cos(i*PI/4),.026] as [number,number,number,number]),red,6)
  },eyes:p=>eyes(p,.115,.045,.235,.062,deep)},
  joints:[...pair('twig','arm',[.33,.14,.02],(p,s)=>{
    p.stroke(0x7a5238,[[0,0,0,.034],[s*.2,.1,.06,.028],[s*.36,.25,.1,.018]],0x7a5238,6);p.stroke(0x7a5238,[[s*.26,.15,.08,.02],[s*.38,.13,.14,.01]],0x7a5238,5)
    p.part('bead',white,s*.38,.32,.12,.1,.1,.1)
   }),solo('base','still',[0,0,0],p=>{upright(p,[[0,.24,.24],[.05,.38,.38],[.2,.46,.46],[.36,.4,.4],[.47,.24,.24],[.5,0,0]],0xe6f4ff,0xf5fbff);for(let i=0;i<7;i++){const a=i*PI*2/7;p.part('bead',white,.42*cos(a),.06,.42*sin(a),.14,.06,.13)}},'ground')]},
 flake:{y:0,air:true,rate:6,rough:.45,
  torso:p=>{
   upright(p,[[-.34,.0,.0],[-.33,.34,.31],[-.2,.24,.22],[0,.14,.13],[.12,.15,.13],[.2,.06,.06],[.21,0,0]],frost,white,.55)
   for(let i=0;i<9;i++){const a=i*PI*2/9;p.part('crystal',i%2?0x86cdf0:white,.29*sin(a),-.35,.27*cos(a),.06,.13,.05)}
  },
  head:{at:[0,.36,.02],scale:1.08,draw:p=>{
   skull(p,.23,.2,.21,0xeaf8ff,white,.7);smile(p,-.085,.21,.06);for(const s of sides){p.part('bead',0xffb2c4,s*.16,-.065,.15,.042,.026,.02);p.stroke(0x86cdf0,[[s*.15,.12,-.05,.09],[s*.27,-.02,-.07,.075],[s*.3,-.2,-.03,.008]],white,8)}
   p.part('cheeks',0x86cdf0,0,.09,-.07,.245,.17,.2);for(let i=-2;i<=2;i++)p.part('crystal',i?frost:white,i*.075,.25+.02*(2-Math.abs(i)),.02,.036,i%2?.1:.14,.036,-i*.22)
  },eyes:p=>eyes(p,.105,-.005,.2,.066,0x3f9be0)},
  joints:[...pair('wing','wing',[.09,.05,-.12],(p,s)=>{
    const ray=(a:number,k:number)=>{
     const x=s*cos(a),y=sin(a);p.stroke(0x8fd6f7,[[0,0,0,.03],[x*k*.5,y*k*.5,-.05,.028],[x*k,y*k,-.08,.012]],white,5)
     for(const t of [.5,.75])for(const j of sides){const b=a+j*.9;p.stroke(white,[[x*k*t,y*k*t,-.06,.02],[x*k*t+s*cos(b)*.15,y*k*t+sin(b)*.15,-.07,.005]],0x8fd6f7,5)}
    }
    ray(1.05,.6);ray(.25,.68);ray(-.6,.5)
   }),...pair('hand','arm',[.13,.05,.05],(p,s)=>p.stroke(0xeaf8ff,[[0,0,0,.045],[s*.11,-.06,.06,.04],[s*.18,.0,.13,.045]],white,7))]},
 mammoth:{y:.72,rate:2.6,
  torso:p=>{
   hide(p,[[-.78,0,.05,.05],[-.6,.36,-.3,.22],[-.25,.45,-.36,.36],[.15,.48,-.38,.5],[.42,.38,-.3,.46],[.62,0,.1,.1]],0x7b5a58,0x5d4348)
   for(const s of sides)for(let i=0;i<7;i++)vane(p,i%2?0x8f6a62:0x6a4c4e,0xa98074,[s*.38,.08,.38-i*.155],[s*.47,-.42-.05*(i%2),.36-i*.165],.13,.05)
   for(let i=0;i<5;i++)p.part('crystal',i%2?0x8fd6f7:white,.13*sin(i*2.2),.5-.05*i,.12-i*.15,.09,.2-.015*i,.09,-.2*sin(i*2.2),-.25)
  },
  head:{at:[0,.36,.6],scale:1.18,draw:p=>{
   skull(p,.31,.28,.27,0x8a665f,0x8a665f,.6);p.part('cheeks',0x6a4c4e,0,.27,-.05,.21,.17,.2)
   for(const i of [-1,0,1])vane(p,0x6a4c4e,0xa98074,[i*.05,.36,.02],[i*.14,.24,.27],.07,.05)
   for(const s of sides){p.stroke(ivory,[[s*.15,-.17,.18,.062],[s*.27,-.38,.36,.056],[s*.25,-.36,.62,.042],[s*.12,-.16,.76,.004]],0xd9f2ff,9);p.part('bead',0xf0a59a,s*.23,-.05,.19,.045,.026,.02)}
  },eyes:p=>eyes(p,.165,.06,.225,.066,0x5fb9ec)},
  joints:[...legs([[.28,.32],[.28,-.36]],.5,.15,0x6a4c4e,0x5d4348),
   ...pair('ear','wing',[.27,.09,-.04],(p,s)=>{p.part('cheeks',0x8a665f,s*.15,-.05,-.02,.2,.26,.05,0,0,s*.35);p.part('bead',0xd49a90,s*.15,-.05,.03,.12,.18,.025,0,0,s*.35)},'head'),
   solo('trunk','trunk',[0,-.06,.24],p=>{p.stroke(0x8a665f,[[0,.02,0,.13],[0,-.17,.14,.1],[0,-.4,.17,.08],[0,-.53,.29,.066],[0,-.47,.4,.06]],0x7b5a58,10);for(let i=0;i<4;i++)p.part('bead',0x6a4c4e,0,-.1-i*.09,.215+.012*i,.09-.01*i,.012,.02)},'head'),
   solo('tail','tail',[0,.0,-.74],p=>{p.stroke(0x7b5a58,[[0,.03,0,.05],[0,-.12,-.1,.035],[0,-.28,-.1,.03]],0x5d4348,7);p.part('plume',0x5d4348,0,-.34,-.1,.055,.11,.05,PI)})]}
} satisfies Record<string,Plan>
