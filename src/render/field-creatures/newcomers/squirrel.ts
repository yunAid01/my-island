import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {ink,ivory,sides,white} from '../../monsters/monster-species.ts'
import type {Sculpture} from '../../monsters/monster-sculpt.ts'
import {ears,eyes,legs,pair,skull,smile,solo,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,maple=0xe2602f,amber=0xf2a33c
const leafAt=(p:Sculpture,c:number,x:number,y:number,z:number,k:number)=>{for(let i=0;i<5;i++){const a=(i-2)*.72;vane(p,c,amber,[x,y,z],[x+k*sin(a)*(i%4?1:.7),y+k*.25,z-k*cos(a)*(i%4?1:.7)],k*.24,k*.1,true)}p.stroke(0x8a4a26,[[x,y,z,.014],[x,y+.03,z+k*.4,.01]],0x8a4a26,5)}
const acorn=(p:Sculpture,x:number,y:number,z:number,k:number)=>{upright(p,[[y-k,0,0,z],[y-k*.8,k*.3,k*.3,z],[y-k*.3,k*.62,k*.62,z],[y+.1*k,k*.66,k*.66,z]].map(r=>r as [number,number,number,number]),0xc98242,0xc98242);p.part('cheeks',0x7a4a2c,x,y+k*.18,z,k*.78,k*.4,k*.78);p.stroke(0x7a4a2c,[[x,y+k*.5,z,k*.1],[x+k*.1,y+k*.85,z,k*.07]],0x7a4a2c,5)}
export const squirrel={
 badger:{y:.32,rate:6.6,
  torso:p=>{
   hide(p,[[-.64,0,.03,.03],[-.48,.29,-.17,.21],[-.12,.36,-.22,.29],[.22,.32,-.21,.26],[.44,.21,-.13,.18],[.54,0,.03,.03]],0x6d6268,0x3a3036)
   for(let i=0;i<5;i++)leafAt(p,i%2?amber:maple,.2*sin(i*2.4),.27-.01*i,.24-i*.17,.17)
  },
  head:{at:[0,.06,.52],scale:1.18,draw:p=>{
   skull(p,.22,.17,.35,ivory,white,.34);p.part('bead',ink,0,-.03,.385,.045,.036,.036);ears(p,.17,.15,-.06,.06,.06,0x3a3036,ivory,.5,true);smile(p,-.085,.33,.06)
   for(const s of sides)p.stroke(0x3a3036,[[s*.045,-.01,.35,.03],[s*.115,.05,.22,.062],[s*.15,.09,.05,.07],[s*.12,.08,-.17,.05]],0x3a3036,8)
  },eyes:p=>eyes(p,.118,.07,.245,.06,amber)},
  joints:[...legs([[.21,.27],[.21,-.28]],.24,.08,0x3a3036,0x3a3036,ivory),
   solo('tail','tail',[0,.06,-.58],p=>p.stroke(0x6d6268,[[0,0,.05,.09],[0,.04,-.13,.12],[0,.12,-.28,.07],[0,.18,-.37,.005]],ivory,9))]},
 raccoon:{y:.42,rate:6,
  torso:p=>{
   hide(p,[[-.52,0,.05,.05],[-.38,.25,-.18,.21],[-.05,.28,-.21,.25],[.24,.25,-.18,.25],[.42,0,.06,.06]],0x8a8088,0xd8cdc4)
   p.stroke(0xb4522f,[[-.24,-.05,.18,.028],[-.2,.18,.1,.028],[.02,.27,-.02,.028],[.24,.12,-.1,.028]],0xb4522f,6);acorn(p,0,.42,-.12,.24)
  },
  head:{at:[0,.2,.44],scale:1.2,draw:p=>{
   skull(p,.235,.185,.29,0x8a8088,white,.36);for(const s of sides){p.part('cheeks',ivory,s*.12,.09,.15,.1,.05,.07);p.part('cheeks',0x352d3a,s*.125,.02,.155,.115,.075,.075)}
   p.part('bead',ink,0,-.025,.325,.042,.034,.034);ears(p,.165,.19,-.03,.075,.095,0x8a8088,ivory,.42);smile(p,-.08,.275,.06)
  },eyes:p=>eyes(p,.115,.025,.205,.06,amber)},
  joints:[...legs([[.17,.22],[.18,-.24]],.3,.068,0x352d3a,0x352d3a,null),
   solo('tail','tail',[0,.06,-.46],p=>{const path=[[0,0,0],[0,.03,-.14],[0,.1,-.28],[0,.21,-.4],[0,.35,-.48],[0,.5,-.5]];path.forEach(([x,y,z],i)=>p.part('cheeks',i%2?0x352d3a:0xa49aa0,x!,y!,z!,.1+.035*sin(i*.6),.11+.025*sin(i*.6),.12))})]},
 dragonfly:{y:0,air:true,rate:19,rough:.5,
  torso:p=>{
   hide(p,[[-.32,.075,-.07,.07],[-.2,.15,-.13,.14],[0,.21,-.17,.2],[.2,.17,-.14,.15],[.3,0,0,0]],maple,0xf7c98a)
   for(const s of sides)for(let i=0;i<3;i++)p.stroke(0x5a3328,[[s*.1,-.12,.14-i*.12,.022],[s*.2,-.23,.18-i*.14,.02],[s*.15,-.33,.2-i*.14,.004]],0x5a3328,5)
  },
  head:{at:[0,.02,.36],scale:1.1,draw:p=>{skull(p,.2,.15,.19,0xc94a26,0xf7c98a,.7);smile(p,-.075,.185,.05);for(const s of sides)p.stroke(0x5a3328,[[s*.05,.13,.08,.016],[s*.1,.25,.14,.012],[s*.15,.29,.2,.018]],amber,5)},eyes:p=>eyes(p,.14,.045,.09,.105,0x63c7a4,.55)},
  joints:[...pair('fore','wing',[.12,.16,.06],(p,s)=>{vane(p,maple,amber,[0,0,0],[s*.96,.1,.12],.14,.05,true);for(let i=0;i<3;i++)vane(p,amber,maple,[s*(.35+.16*i),.05,.03],[s*(.55+.16*i),.1,.26-.02*i],.07,.02,true)}),
   ...pair('hind','wing',[.11,.14,-.12],(p,s)=>{vane(p,amber,maple,[0,0,0],[s*.8,.06,-.3],.15,.05,true);for(let i=0;i<2;i++)vane(p,maple,amber,[s*(.32+.18*i),.04,-.12-.06*i],[s*(.42+.2*i),.06,-.42-.03*i],.07,.02,true)}),
   solo('tail','tail',[0,.01,-.3],p=>{for(let i=0;i<7;i++)p.part('cheeks',i%2?0xf2a33c:maple,0,.012*i,-.06-i*.115,.085-.005*i,.08-.005*i,.075);for(const s of sides)vane(p,maple,amber,[0,.08,-.8],[s*.14,.1,-1.0],.06,.02,true)})]},
 bear:{y:.36,rate:3,
  torso:p=>{
   upright(p,[[-.08,0,0],[-.04,.34,.32],[.2,.48,.44],[.45,.46,.42],[.68,.37,.33,.03],[.82,.2,.18,.04],[.87,0,0,.04]],0x8a5a34,0xe2b678,.62)
   for(let i=0;i<7;i++)p.stroke(amber,[[-.2+.067*i,.77-.02*(i-3)**2*.3,.27,.04],[-.2+.067*i,.68,.35,.036],[-.2+.067*i,.6-.07*(i%3),.4,.034]],0xffc85a,7)
   for(const s of sides)p.stroke(0x6a4028,[[s*.36,.72,.0,.04],[s*.42,.45,.12,.04],[s*.34,.2,.28,.02]],0x6a4028,6)
   upright(p,[[.12,.18,.16,-.46],[.18,.27,.24,-.46],[.42,.3,.27,-.46],[.6,.24,.21,-.46],[.63,.2,.18,-.46],[.7,.24,.21,-.46],[.73,.2,.18,-.46],[.73,0,0,-.46]],0xd98a3a,0xd98a3a);p.part('cheeks',amber,0,.74,-.46,.2,.07,.18);for(let i=0;i<5;i++)p.stroke(amber,[[-.2+i*.1,.72,-.66,.04],[-.2+i*.1,.55-.06*(i%2),-.72,.034]],amber,6)
  },
  head:{at:[0,.95,.1],scale:1.24,draw:p=>{
   skull(p,.265,.225,.22,0x8a5a34,0x8a5a34,.7);p.part('cheeks',0xe2b678,0,-.07,.19,.13,.095,.1);p.part('bead',ink,0,-.03,.285,.045,.034,.03);smile(p,-.105,.285,.055)
   ears(p,.2,.21,-.03,.09,.09,0x8a5a34,0xe2b678,.4,true);leafAt(p,maple,.02,.235,.03,.2);p.stroke(amber,[[.03,-.12,.285,.018],[.035,-.2,.28,.02]],amber,6)
  },eyes:p=>eyes(p,.115,.035,.2,.06,amber)},
  joints:[...legs([[.24,.02]],.26,.14,0x7a4c2c,0x7a4c2c,ivory,true),
   ...pair('arm','arm',[.4,.6,.06],(p,s)=>{p.stroke(0x8a5a34,[[0,.02,0,.15],[s*.17,-.14,.08,.135],[s*.16,-.36,.24,.12]],0x7a4c2c,10);p.part('cheeks',0x7a4c2c,s*.15,-.42,.29,.145,.12,.14);for(let i=0;i<4;i++)p.stroke(ivory,[[s*.15+(i-1.5)*.062,-.44,.4,.024],[s*.15+(i-1.5)*.066,-.5,.47,.003]],ivory,6)})]}
} satisfies Record<string,Plan>
