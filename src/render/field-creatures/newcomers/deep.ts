import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {gold,ivory,sides,white} from '../../monsters/monster-species.ts'
import {brows,eyes,pair,skull,smile,solo,stilts,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,coral=0xff7f7a
export const deep={
 turtle:{y:0,air:true,rate:3.4,
  torso:p=>{
   hide(p,[[-.6,0,-.02,-.02],[-.42,.32,-.13,.08],[0,.46,-.17,.1],[.36,.34,-.13,.08],[.52,0,-.02,-.02]],0x4a8f86,0xf3e6b8)
   upright(p,[[-.02,.5,.6],[.05,.5,.6],[.2,.42,.5],[.33,.26,.32],[.4,0,0]],0x2f6f7f,0x2f6f7f)
   for(let i=0;i<8;i++){const a=i*PI/4;p.part('bead',i%2?0x4fa3a4:0x3c8893,.31*sin(a),.21,.38*cos(a),.13,.07,.15,-sin(a)*.6,cos(a)*.6)}p.part('bead',0x67bdb4,0,.36,0,.17,.065,.2)
   const twig=(x:number,z:number,k:number,c:number)=>{for(let i=0;i<4;i++){const a=i*1.7;p.stroke(c,[[x,.28,z,.06*k],[x+.07*k*sin(a),.28+.2*k,z+.07*k*cos(a),.045*k],[x+.17*k*sin(a),.28+(.34+.04*i)*k,z+.17*k*cos(a),.03*k]],0xffc9b8,7)}}
   twig(-.14,-.12,1,coral);twig(.17,.08,.72,0xf7a83e);twig(.08,-.3,.6,0xc277d6)
  },
  head:{at:[0,.03,.62],scale:1.1,draw:p=>{skull(p,.2,.165,.25,0x5fae98,ivory,.55);smile(p,-.05,.275,.075);p.stroke(0x5fae98,[[0,-.02,-.1,.13],[0,-.03,-.28,.12]],0x5fae98,9);for(const s of sides)p.part('bead',0xffa79b,s*.15,-.045,.18,.04,.024,.02)},eyes:p=>eyes(p,.12,.04,.17,.068,gold)},
  joints:[...pair('fin','wing',[.36,-.03,.28],(p,s)=>{p.stroke(0x5fae98,[[0,0,0,.09],[s*.28,.02,-.04,.1],[s*.55,.0,-.22,.06],[s*.68,-.02,-.4,.006]],0x3c8893,8);for(let i=0;i<4;i++)p.part('bead',0x3c8893,s*(.2+.1*i),.085,-.04-.05*i,.045,.015,.045)}),
   ...pair('back','wing',[.28,-.04,-.38],(p,s)=>p.stroke(0x5fae98,[[0,0,0,.075],[s*.18,0,-.14,.075],[s*.28,-.01,-.3,.006]],0x3c8893,8)),
   solo('tail','tail',[0,-.03,-.54],p=>p.stroke(0x5fae98,[[0,0,.05,.06],[0,0,-.12,.035],[0,.02,-.22,.003]],0x3c8893,7))]},
 lobster:{y:.33,rate:7,rough:.5,
  torso:p=>{
   hide(p,[[-.3,.2,-.12,.14],[-.1,.26,-.15,.19],[.16,.27,-.16,.22],[.38,.18,-.11,.16],[.5,0,.02,.02]],0x3f6fc4,0xf0b183,.75)
   p.part('bead',0x86aef0,.09,.19,.14,.05,.02,.12)
  },
  head:{at:[0,.08,.44],scale:1.06,draw:p=>{
   skull(p,.19,.13,.21,0x3f6fc4,0xf0b183,.6);smile(p,-.05,.215,.055)
   for(const s of sides){p.stroke(0x3f6fc4,[[s*.1,.08,.1,.045],[s*.13,.18,.13,.04]],0x3f6fc4,7);p.stroke(coral,[[s*.07,.02,.2,.024],[s*.24,.2,.38,.016],[s*.46,.38,.3,.01],[s*.62,.42,.06,.002]],0xf0b183,6)}
  },eyes:p=>eyes(p,.135,.22,.15,.066,coral,.2)},
  joints:[...stilts([.2,.02,-.16],.18,.31,.36,0x3160b0,coral),
   ...pair('claw','arm',[.2,.02,.34],(p,s)=>{
    const k=s>0?1.15:.95
    p.stroke(0x3160b0,[[0,0,0,.055],[s*.2,.04,.08,.055],[s*.27,.12,.24,.06]],0x3160b0,8);p.part('cheeks',0x3f6fc4,s*.28,.15,.36,.15*k,.11*k,.17*k)
    for(const j of sides)p.stroke(0x3f6fc4,[[s*.28+j*.07*k,.15,.42,.08*k],[s*.28+j*.12*k,.16,.58,.055*k],[s*.28+j*.025,.17,.72,.004]],coral,8)
    for(let i=0;i<3;i++)p.part('bead',ivory,s*.28-s*.045,.17,.5+.05*i,.018,.02,.018)
   }),
   {...solo('tail','tail',[0,.02,-.28],p=>{
    for(let i=0;i<4;i++)p.part('cheeks',i%2?0x3f6fc4:0x4f80d6,0,-.015*i,-.05-i*.13,.21-.027*i,.14-.017*i,.1)
    for(let i=-2;i<=2;i++)vane(p,i%2?0x4f80d6:coral,0xf0b183,[0,-.05,-.5],[.13*i,-.05,-.82+.04*i*i],.085,.03,true)
   }),s:-.3}]},
 clam:{y:.34,rate:2.2,sway:.01,rough:.42,
  torso:p=>{p.part('cheeks',0xf49bb0,0,-.02,.03,.4,.17,.34);for(let i=0;i<9;i++){const a=(i-4)*.33;p.part('bead',0xffc0cc,.43*sin(a),-.05,.03+.4*cos(a),.085,.05,.075)}},
  head:{at:[0,.1,.18],scale:1,draw:p=>{p.part('cheeks',0xffb6c4,0,0,0,.25,.19,.19);smile(p,-.055,.178,.06);for(const s of sides)p.part('bead',0xff8498,s*.17,-.045,.13,.04,.024,.02);p.part('bead',white,0,.23,.0,.115,.115,.115);p.part('bead',0xffe9f4,-.03,.265,.06,.035,.035,.035)},eyes:p=>eyes(p,.105,.03,.14,.066,0x7ad3dd)},
  joints:[solo('lid','jaw',[0,.05,-.42],p=>{
    p.surface(18,7,(u,t)=>{const a=(u-.5)*PI*1.15,r=t*(1+.045*cos(u*18*PI));return {x:.66*r*sin(a)*1.0,y:.3*(1-t**2.4)**.7+.03+.0*t,z:.06+.86*r*Math.max(.02,cos(a*.86))} as never},(u,t)=>Math.floor(u*18)%2?(t>.8?0xe9c9f2:0x9a7fd0):t>.8?0xf7e3fb:0xb79be2)
    p.part('cheeks',0x8468bd,0,.12,.04,.2,.15,.13);for(let i=-2;i<=2;i++)p.part('bead',coral,i*.17,.27-.02*i*i,.3,.045,.04,.045)
   }),
   solo('dish','still',[0,0,0],p=>{
    upright(p,[[0,.24,.2],[.03,.4,.36],[.14,.6,.52],[.27,.7,.62,.02],[.33,.68,.6,.02],[.26,.55,.48,.02],[.24,0,0]],0x9a7fd0,0xb79be2,.4)
    for(let i=0;i<11;i++){const a=(i-5)*.42;p.stroke(i%2?0xe9c9f2:0x8468bd,[[.36*sin(a),.03,.33*cos(a),.04],[.6*sin(a),.15,.53*cos(a),.05],[.69*sin(a),.3,.62*cos(a),.045]],0xf7e3fb,6)}
   },'ground')]},
 shark:{y:0,air:true,rate:4,rough:.55,
  torso:p=>{
   hide(p,[[-.92,.05,-.04,.07],[-.7,.12,-.1,.13],[-.35,.27,-.23,.25],[.05,.36,-.3,.33],[.38,.32,-.26,.28],[.62,.2,-.15,.17],[.7,0,0,0]],0x4c6f9c,0xeaf3f7)
   p.stroke(0x4c6f9c,[[0,.24,.1,.13],[0,.47,-.04,.075],[0,.66,-.22,.006]],0x35517a,9);p.stroke(0x4c6f9c,[[0,.12,-.55,.05],[0,.24,-.66,.004]],0x35517a,7)
   for(const s of sides)for(let i=0;i<3;i++)p.stroke(0x35517a,[[s*.33,.08,.22-i*.09,.012],[s*.345,-.04,.2-i*.09,.014],[s*.3,-.14,.22-i*.09,.004]],0x35517a,5)
  },
  head:{at:[0,.0,.66],scale:1.12,draw:p=>{
   hide(p,[[-.2,.18,-.14,.15],[-.02,.46,-.09,.11],[.1,.56,-.08,.095],[.2,.54,-.065,.075],[.27,.4,-.03,.03],[.29,0,0,0]],0x4c6f9c,0xeaf3f7,.8)
   for(const s of sides)p.part('cheeks',0x5b80ad,s*.53,.01,.08,.11,.125,.15)
   p.part('bead',0x8d3b51,0,-.1,.12,.17,.05,.11);for(let i=-3;i<=3;i++)p.part('claw',white,i*.047,-.09-.0*i,.215-.008*i*i,.024,.04,.02,PI)
   for(let i=-1;i<=1;i++)p.part('crystal',gold,i*.11,.17+(i?0:.03),.03,.04,i?.08:.12,.04,-i*.2);brows(p,0x35517a,.5,.15,.19,.09,.04)
  },eyes:p=>eyes(p,.52,.035,.185,.072,gold,.35)},
  joints:[...pair('fin','wing',[.3,-.1,.12],(p,s)=>p.stroke(0x4c6f9c,[[0,0,0,.11],[s*.26,-.04,-.08,.09],[s*.54,-.05,-.28,.006]],0x35517a,9)),
   solo('tail','tail',[0,.02,-.86],p=>{p.stroke(0x4c6f9c,[[0,0,.08,.08],[0,.2,-.14,.07],[0,.5,-.34,.005]],0x35517a,9);p.stroke(0x4c6f9c,[[0,0,.05,.07],[0,-.14,-.12,.055],[0,-.3,-.24,.005]],0x35517a,8)})]}
} satisfies Record<string,Plan>
