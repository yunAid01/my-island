import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides} from '../../monsters/monster-species.ts'
import {brows,ears,eyes,legs,pair,skull,smile,solo,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,sand=0xe3b26f,blue=0x2f6fb0,teal=0x3fa7a0
export const desert={
 camel:{y:.66,rate:4,
  torso:p=>{
   hide(p,[[-.58,0,.06,.06],[-.44,.22,-.18,.19],[-.1,.29,-.23,.24],[.22,.27,-.2,.23],[.44,.17,-.1,.2],[.54,0,.06,.06]],sand,0xf4d9a4)
   p.stroke(sand,[[0,.02,.4,.17],[0,.08,.6,.12],[0,.3,.68,.1],[0,.48,.68,.11]],sand,10)
   upright(p,[[.12,.3,.3,-.08],[.28,.24,.25,-.08],[.44,.14,.15,-.08],[.54,.06,.06,-.08],[.57,0,0,-.08]],0xc98f4e,0xc98f4e)
   for(const s of sides){p.surface(6,5,(u,t)=>({x:s*(.12+.2*sin(t*PI*.55)),y:.3-.42*t,z:-.31+.46*u}) as never,(u,t)=>t>.8?gold:u<.18||u>.82?0xd9473f:teal);for(let i=0;i<4;i++)p.part('bead',gold,s*.32,-.15,-.27+i*.125,.028,.05,.028)}
  },
  head:{at:[0,.6,.74],scale:1.05,draw:p=>{
   skull(p,.17,.155,.36,sand,0xf4d9a4,.62);ears(p,.15,.15,-.07,.06,.085,sand,0xf2a98e,.8);for(const s of sides)p.part('bead',ink,s*.045,-.02,.375,.016,.012,.012);smile(p,-.075,.36,.08)
   for(const i of [-1,0,1])p.part('plume',0xb0763c,i*.05,.19,-.03,.05,.1,.05,-i*.4)
  },eyes:p=>eyes(p,.12,.055,.15,.066,0x8a5a2c,.5)},
  joints:[...legs([[.16,.28],[.16,-.32]],.52,.062,sand,0xb0763c,null),
   solo('tail','tail',[0,.08,-.54],p=>{p.stroke(sand,[[0,0,.03,.04],[0,-.12,-.09,.028],[0,-.27,-.08,.024]],sand,7);p.part('plume',0xb0763c,0,-.33,-.08,.045,.09,.045,PI)})]},
 cactus:{y:.24,rate:5,sway:.04,
  torso:p=>{
   p.surface(24,7,(u,t)=>{const a=u*2*PI,y=-.08+.98*t,r=.33*Math.max(0,1-(2*Math.max(0,t-.5))**3)**.5*(t<.01?.6:1)*(1+.055*cos(a*12));return {x:r*sin(a),y,z:r*.94*cos(a)} as never},u=>Math.floor(u*24+.5)%2?0x4c9a57:0x6cb865)
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){const a=i*PI/3+j*.5;if(cos(a)>.55&&j>1)continue;p.part('claw',ivory,.335*sin(a),.06+j*.18,.315*cos(a),.014,.05,.014,-sin(a)*1.3,cos(a)*1.3)}
   for(let i=0;i<6;i++){const a=i*PI/3;p.part('bead',0xff7fa5,.1*cos(a),.93,.1*sin(a),.085,.04,.085,cos(a)*.5,-sin(a)*.5)}p.part('bead',gold,0,.95,0,.055,.045,.055)
  },
  head:{at:[0,.5,.2],draw:p=>{brows(p,0x2f6b45,.12,.15,.14,.11,.055);smile(p,-.11,.165,.09,.012);for(const s of sides){p.part('bead',0xff9d8a,s*.2,-.075,.09,.045,.028,.03);p.stroke(ivory,[[s*.04,-.11,.165,.016],[s*.042,-.155,.17,.002]],ivory,5)}},eyes:p=>eyes(p,.12,.02,.125,.08,gold,.4)},
  joints:[...legs([[.15,.03]],.17,.075,0x3f8650,0x3f8650,null),
   ...pair('arm','arm',[.29,.38,0],(p,s)=>{const y=s>0?.0:.06;p.stroke(0x5aa95d,[[0,y,0,.1],[s*.17,y-.01,.02,.105],[s*.25,y+.13,.03,.1],[s*.25,y+.3,.03,.085],[s*.25,y+.36,.03,.02]],0x6cb865,9);for(let i=0;i<4;i++)p.part('claw',ivory,s*.35,y+.05+i*.07,.03,.013,.045,.013,-s*1.4)})]},
 djinn:{y:0,air:true,rate:3.6,rough:.6,
  torso:p=>{
   upright(p,[[-.12,.17,.15],[.05,.24,.2],[.2,.28,.22],[.32,.2,.17],[.38,0,0]],0x6a7fd6,0x8fa2ee,.6)
   p.stroke(gold,Array.from({length:13},(_,i)=>[.2*sin(i*PI/6),-.08,.18*cos(i*PI/6),.045] as [number,number,number,number]),gold,7);p.part('crystal',0xe8453f,0,-.08,.22,.05,.05,.03)
   for(const s of sides)p.stroke(gold,[[s*.24,.27,.06,.035],[s*.12,.16,.2,.03],[0,.08,.225,.028]],gold,6)
  },
  head:{at:[0,.5,.03],scale:1.08,draw:p=>{
   skull(p,.22,.19,.21,0x8fa2ee,0x8fa2ee,.7);p.part('cheeks',ivory,0,.17,-.03,.25,.12,.24);p.part('cheeks',0xf4e2bd,0,.27,-.03,.17,.1,.17);p.part('crystal',0xe8453f,0,.2,.21,.05,.065,.035);vane(p,teal,gold,[0,.24,.16],[.05,.56,.1],.075)
   for(const s of sides){p.stroke(ink,[[s*.01,-.065,.215,.02],[s*.09,-.08,.2,.022],[s*.18,-.02,.15,.004]],ink,6);p.part('shield',0x8fa2ee,s*.23,.02,-.02,.05,.1,.05,PI-s*1.1)}
   brows(p,ink,.1,.11,.19,.08,.03)
  },eyes:p=>eyes(p,.1,.025,.17,.06,gold)},
  joints:[...pair('arm','arm',[.25,.22,.02],(p,s)=>{p.stroke(0x6a7fd6,[[0,0,0,.075],[s*.17,-.1,.05,.07],[s*.21,.02,.22,.055]],0x8fa2ee,8);p.part('bead',0x8fa2ee,s*.21,.05,.25,.075,.07,.07);p.stroke(gold,Array.from({length:9},(_,i)=>[s*.21+.062*cos(i*PI/4),-.01+.03*sin(i*PI/4),.17+.055*sin(i*PI/4),.018] as [number,number,number,number]),gold,5)}),
   solo('whirl','spin',[0,-.12,0],p=>{
    for(let j=0;j<5;j++){const r=.23-.036*j,y=-.04-.115*j;p.stroke(j%2?0xd9a763:0xf0cf93,Array.from({length:12},(_,i)=>{const a=i*PI*2/10+j;return [r*cos(a)*(1+.02*i),y-.005*i,r*sin(a)*(1+.02*i),.062-.007*j] as [number,number,number,number]}),0xfbe7bf,7)}
    p.stroke(0xd9a763,[[0,.05,0,.22],[0,-.2,0,.17],[.01,-.42,0,.1],[0,-.56,0,.06],[-.02,-.68,0,.004]],0xf0cf93,9);for(let i=0;i<4;i++){const a=i*PI/2;p.part('rock',0xc98f4e,.42*cos(a),-.1-.1*i,.42*sin(a),.04,.04,.04)}
   })]},
 sphinx:{y:.56,rate:3.2,rough:.6,
  torso:p=>{
   hide(p,[[-.76,0,.04,.04],[-.6,.28,-.22,.25],[-.25,.29,-.2,.26],[.14,.34,-.25,.34],[.4,.29,-.22,.36],[.56,0,.1,.1]],0xe9b949,0xf8dc93,.8)
   for(let i=0;i<4;i++)p.stroke(i%2?blue:teal,Array.from({length:9},(_,j)=>{const a=(j-4)*.3;return [(.24+.035*i)*sin(a)*1.25,.3-.075*i-.05*cos(a),.36+.12*cos(a)+.03*i,.032] as [number,number,number,number]}),i%2?blue:teal,6)
   p.part('crystal',0xe8453f,0,.0,.61,.06,.075,.04)
  },
  head:{at:[0,.5,.5],scale:1.2,draw:p=>{
   upright(p,[[-.26,.36,.13,-.1],[-.1,.35,.16,-.09],[.06,.32,.2,-.06],[.2,.25,.2,-.03],[.27,.12,.12,-.03],[.29,0,0,-.03]],0xf4cd62,0xf4cd62)
   for(let i=0;i<5;i++)for(const s of sides)p.stroke(blue,[[s*(.24-.0*i),.15-i*.09,.1-.02*i,.018],[s*(.31+.012*i),.13-i*.09,.0,.024],[s*(.3+.015*i),.13-i*.09,-.12,.018]],blue,5)
   skull(p,.215,.19,.21,0xf0c98d,0xf8e0b8,.62);p.stroke(blue,Array.from({length:7},(_,j)=>{const a=(j-3)*.4;return [.23*sin(a),.17,.02+.19*cos(a),.03] as [number,number,number,number]}),blue,6)
   p.stroke(gold,[[0,.18,.2,.035],[0,.28,.24,.032],[0,.31,.31,.03],[0,.27,.36,.006]],0xe8453f,7);p.part('claw',ink,0,-.015,.232,.035,.02,.02);smile(p,-.075,.225,.07)
   for(const s of sides)p.stroke(ink,[[s*.12,.02,.185,.012],[s*.185,.035,.14,.012],[s*.22,.06,.09,.003]],ink,5);p.stroke(blue,[[0,-.15,.16,.04],[0,-.25,.2,.045],[0,-.33,.22,.03]],gold,7)
  },eyes:p=>eyes(p,.1,.03,.165,.058,teal)},
  joints:[...legs([[.22,.34],[.22,-.44]],.4,.105,0xe9b949,0xf8dc93),
   ...pair('wing','wing',[.22,.24,.06],(p,s)=>{for(let i=0;i<6;i++)vane(p,i%3===0?blue:i%3===1?gold:teal,i%2?ivory:gold,[0,-.03*i,0],[s*(.34-.02*i),.5-.14*i,-.46-.04*i],.11,.07);p.stroke(gold,[[0,0,.04,.07],[s*.16,.24,-.1,.055],[s*.3,.46,-.36,.008]],gold,8)}),
   solo('tail','tail',[0,.12,-.7],p=>{p.stroke(0xe9b949,[[0,0,.04,.06],[0,.04,-.2,.045],[.06,.26,-.34,.04],[.02,.46,-.28,.036]],0xe9b949,8);p.part('plume',blue,.02,.55,-.26,.08,.14,.08)})]}
} satisfies Record<string,Plan>
