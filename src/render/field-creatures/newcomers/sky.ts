import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides,white} from '../../monsters/monster-species.ts'
import {brows,curl,ears,eyes,legs,pair,skull,smile,solo,type Plan} from './kit.ts'
import type {Sculpture} from '../../monsters/monster-sculpt.ts'

const {sin,cos,PI}=Math,bolt=0xffd84a
const zigzag=(p:Sculpture,c:number,x:number,y:number,z:number,k:number,lean=0)=>p.stroke(c,[[x,y,z,.07*k],[x+.09*k,y-.17*k,z+lean,.055*k],[x-.03*k,y-.2*k,z+lean,.06*k],[x+.05*k,y-.42*k,z+lean*2,.003]],c,5)
export const sky={
 lamb:{y:.5,rate:6.4,
  torso:p=>{
   hide(p,[[-.5,0,.05,.05],[-.38,.27,-.18,.24],[0,.34,-.23,.29],[.34,.27,-.18,.24],[.46,0,.05,.05]],0xf4f7ff,0xdbe4f7)
   for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const a=-1.9+i*.633+(j%2?.3:0),k=j===0||j===3?.82:1
    p.part('bead',(i+j)%3?white:0xdfe9fb,.31*k*sin(a),.05+.27*k*cos(a),.36-j*.25,.17*k,.16*k,.17)
   }
   p.part('bead',white,0,.1,-.55,.13,.13,.13)
  },
  head:{at:[0,.2,.5],scale:1.1,draw:p=>{
   skull(p,.2,.17,.29,0xf3cdb0,ivory,.5);p.part('bead',0xe08f86,0,-.02,.315,.04,.028,.022);smile(p,-.07,.29,.06)
   for(let i=0;i<6;i++){const a=i*PI/3;p.part('bead',i%2?white:0xe7effc,.13*sin(a),.17+.03*cos(a),-.04+.1*cos(a),.1,.095,.1)}
   p.part('bead',white,0,.24,-.02,.12,.1,.12)
   for(const s of sides){
    p.stroke(gold,curl(1.15,.13,.045,.055,.012,(a,r,t)=>[s*(.21+.09*t),.05+r*cos(a),-.06-r*sin(a)]),0xfff0b8,8)
    p.part('bead',0xf3cdb0,s*.27,-.07,-.03,.1,.045,.055,-s*.4)
   }
  },eyes:p=>eyes(p,.115,.035,.2,.07,0x6aa9e8)},
  joints:[...legs([[.17,.25],[.17,-.24]],.36,.062,0xf3cdb0,0x7d6a86,null)]},
 cloud:{y:0,air:true,rate:3.4,
  torso:p=>{
   const puffs=[[0,0,0,.36],[-.32,-.05,0,.26],[.33,-.04,-.02,.27],[-.17,.22,-.04,.26],[.17,.25,-.05,.28],[0,.1,-.22,.28],[-.48,-.12,-.02,.16],[.5,-.12,-.03,.17],[0,-.14,.08,.27]] as const
   for(const [x,y,z,r] of puffs)p.part('cheeks',y>.2?0xa9b4d6:y<-.1?0x6b7299:0x8c97c0,x,y,z,r,r*.86,r*.9)
  },
  head:{at:[0,.02,.27],draw:p=>{
   brows(p,0x3f4468,.14,.17,.12,.13,.075);p.stroke(ink,[[-.09,-.13,.11,.008],[-.04,-.095,.125,.013],[0,-.088,.13,.013],[.04,-.095,.125,.013],[.09,-.13,.11,.008]],ink,5)
   for(const s of sides)p.part('bead',0xe58fa8,s*.23,-.06,.05,.055,.034,.03)
  },eyes:p=>eyes(p,.135,.035,.08,.085,bolt,.25)},
  joints:[...pair('puff','arm',[.52,-.02,.12],(p,s)=>{p.part('cheeks',0xa9b4d6,s*.07,0,.03,.14,.12,.13);p.part('bead',0x8c97c0,s*.15,.05,.08,.08,.075,.08)}),
   solo('bolt','tail',[0,-.27,-.02],p=>{zigzag(p,bolt,-.06,.02,0,1.25);zigzag(p,0xffb52e,.22,.05,-.04,.8);zigzag(p,0xffb52e,-.3,.05,-.04,.75)},undefined,.5)]},
 crane:{y:.86,rate:4.6,
  torso:p=>{
   hide(p,[[-.56,0,.09,.09],[-.38,.16,-.08,.16],[-.08,.24,-.19,.22],[.2,.21,-.18,.22],[.36,.12,-.06,.22],[.43,0,.12,.12]],0xf2f5fb,white)
   p.stroke(0xf2f5fb,[[0,.06,.28,.13],[0,.24,.42,.085],[0,.46,.4,.066],[0,.66,.44,.07]],0x2f3a5c,10)
   for(const s of sides)for(let i=0;i<4;i++)vane(p,i%2?0x2f3a5c:0x44547f,bolt,[s*.09,.13-.02*i,-.3],[s*(.12+.05*i),.12-.1*i,-.82+.05*i],.085,.05,true)
  },
  head:{at:[0,.74,.46],scale:1.02,draw:p=>{
   skull(p,.155,.14,.2,0xf2f5fb,white,.5);p.part('bead',0xe8453f,0,.12,.03,.09,.05,.12)
   p.stroke(bolt,[[0,-.03,.17,.052],[0,-.045,.34,.032],[0,-.06,.52,.004]],0xf08c2c,8)
   for(const i of [-1,0,1])p.stroke(bolt,[[i*.03,.13,-.08,.026],[i*.09,.27,-.18,.02],[i*.13,.33+.05*(1-Math.abs(i)),-.33,.002]],0xffb52e,6)
  },eyes:p=>eyes(p,.105,.03,.115,.056,0x4aa8ff,.6)},
  joints:[...legs([[.1,.02]],.74,.034,0x39425f,0x39425f,bolt),
   ...pair('wing','wing',[.19,.12,.1],(p,s)=>{
    for(let i=0;i<6;i++)vane(p,i>3?0x2f3a5c:i%2?0xe4ebf7:white,i>2?bolt:0xb9cbe9,[0,0,-.06*i],[s*(.62-.05*i),.2-.09*i,-.1-.13*i],.1,.07,true)
    p.stroke(white,[[0,0,.05,.06],[s*.3,.12,.05,.05],[s*.6,.2,-.08,.006]],0xb9cbe9)
   })]},
 lion:{y:.62,rate:4.2,
  torso:p=>{
   hide(p,[[-.72,0,.08,.08],[-.56,.25,-.2,.24],[-.2,.29,-.21,.27],[.16,.35,-.27,.35],[.42,.31,-.24,.36],[.6,0,.1,.1]],0x8296c9,0xe9efff)
   for(let i=0;i<5;i++)p.part('bead',white,.1*sin(i*2),.31-.02*i,.2-i*.17,.14,.09,.14)
  },
  head:{at:[0,.36,.56],scale:1.3,draw:p=>{
   for(let r=0;r<2;r++)for(let i=0;i<13;i++){
    const a=i*2*PI/13+(r?.24:0),k=r?.47:.36
    vane(p,r?(i%2?0x54669f:0x6b7fb8):white,r?bolt:0xcfdcff,[.13*sin(a),.13*cos(a),-.02-.07*r],[k*sin(a),k*cos(a)-.02,-.14-.14*r],r?.13:.11,.06)
   }
   skull(p,.235,.19,.27,0xa9b8e2,ivory,.55);p.part('claw',ink,0,.005,.295,.06,.032,.032);smile(p,-.075,.285,.09,.011)
   ears(p,.185,.2,.02,.085,.095,0x8296c9,0xf4c6c0,.5,true);brows(p,0x54669f,.12,.135,.21,.09)
   p.stroke(bolt,[[0,.2,.12,.03],[.045,.27,.12,.026],[-.02,.29,.11,.028],[.02,.42,.1,.002]],bolt,5)
   for(const s of sides)p.stroke(ivory,[[s*.07,-.09,.25,.022],[s*.072,-.14,.26,.016],[s*.07,-.18,.255,.002]],ivory,6)
  },eyes:p=>eyes(p,.115,.045,.205,.064,bolt)},
  joints:[...legs([[.23,.32],[.21,-.4]],.46,.105,0x8296c9,0x6b7fb8),
   solo('tail','tail',[0,.1,-.66],p=>{
    p.stroke(0x8296c9,[[0,0,0,.065],[0,.05,-.25,.05],[0,.28,-.42,.045],[0,.5,-.42,.05]],0x6b7fb8,8)
    for(let i=0;i<6;i++){const a=i*PI/3;p.part('bead',i%2?white:0xcfdcff,.08*cos(a),.57,-.42+.08*sin(a),.1,.12,.1)}
    zigzag(p,bolt,0,.95,-.42,.9)
   })]}
} satisfies Record<string,Plan>
