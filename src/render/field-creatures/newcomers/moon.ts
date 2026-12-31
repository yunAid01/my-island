import {hide} from '../../monsters/monster-hide.ts'
import {vane} from '../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides,white} from '../../monsters/monster-species.ts'
import type {Stroke} from '../../monsters/monster-sculpt.ts'
import {brows,ears,eyes,legs,pair,skull,smile,solo,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,mint=0x9cf9ef,night=0x33386b,steel=0xd8dcec
const ring=(r:number,y:number,k:number,n=13):Stroke[]=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/(n-1)),y,r*cos(i*2*PI/(n-1)),k])
export const moon={
 starfish:{y:0,air:true,rate:3.4,
  torso:p=>{
   p.part('cheeks',0xffc65a,0,0,0,.27,.27,.17)
   for(let i=0;i<5;i++){const a=i*PI*2/5,x=sin(a),y=cos(a);p.stroke(0xffc65a,[[x*.1,y*.1,0,.17],[x*.34,y*.34,0,.125],[x*.56,y*.56,.03,.05],[x*.62,y*.62,.04,.01]],0xff8f5a,10);for(let j=0;j<3;j++)p.part('bead',0xffe9a8,x*(.27+.1*j),y*(.27+.1*j),.135-.03*j,.036-.006*j,.036-.006*j,.02)}
  },
  head:{at:[0,.02,.13],draw:p=>{smile(p,-.085,.06,.07,.012);for(const s of sides)p.part('bead',0xff8f7a,s*.18,-.05,.0,.045,.028,.025)},eyes:p=>eyes(p,.1,.03,.04,.076,0x7a6ed8,.2)},
  joints:[solo('dust','spin',[0,0,-.02],p=>{for(let i=0;i<5;i++){const a=i*PI*2/5;p.star(i%2?white:mint,.68*cos(a),.14*sin(i*2),.68*sin(a),.075)}}),
   solo('trail','tail',[0,-.05,-.12],p=>{for(let i=0;i<4;i++)vane(p,i%2?mint:0xffe9a8,white,[.09*(i-1.5),0,0],[.17*(i-1.5),.1*sin(i*2),-.62-.12*(i%2)],.075,.05,true)})]},
 rover:{y:.34,rate:4,sway:.008,rough:.5,
  torso:p=>{
   hide(p,[[-.46,0,.02,.02],[-.44,.28,-.12,.2],[0,.32,-.14,.23],[.4,.28,-.12,.18],[.43,0,.02,.02]],steel,0x9aa3c4,.35)
   for(const s of sides){p.part('bead',gold,s*.31,.04,.2,.03,.055,.055);p.stroke(0xf08a4a,[[s*.29,.11,-.36,.02],[s*.315,.12,0,.02],[s*.28,.1,.34,.02]],0xf08a4a,5)}
   for(let j=0;j<2;j++)p.surface(4,2,(u,t)=>({x:(j?1:-1)*(.08+.5*u),y:.32-.1*u,z:-.36+.34*t}) as never,(u,t)=>Math.round(u*4+t*2)%2?0x3f5fb8:0x5c82dc)
   for(const s of sides)for(const z of [.24,-.24])p.stroke(0x9aa3c4,[[s*.2,-.04,z,.05],[s*.36,-.12,z*1.2,.045]],0x9aa3c4,6)
   for(const s of sides)p.stroke(0x9aa3c4,[[s*.2,.14,-.2,.03],[s*.3,.285,-.19,.025]],0x9aa3c4,6)
   p.stroke(steel,[[0,.18,-.18,.05],[0,.31,-.19,.05]],steel,7);p.stroke(0x9aa3c4,[[0,.12,.24,.06],[0,.3,.28,.05],[0,.4,.29,.06]],0x9aa3c4,8)
  },
  head:{at:[0,.5,.3],scale:1.08,draw:p=>{
   hide(p,[[-.17,0,0,0],[-.16,.25,-.13,.14],[.05,.28,-.15,.16],[.16,.26,-.14,.14],[.165,0,0,0]],steel,0x9aa3c4,.38);p.part('cheeks',0x29305a,0,0,.12,.235,.125,.075);smile(p,-.075,.2,.05,.01)
   p.stroke(0x9aa3c4,[[.17,.12,-.03,.02],[.2,.3,-.05,.014],[.2,.4,-.05,.014]],0x9aa3c4,5);p.part('bead',0xff6a5a,.2,.42,-.05,.04,.04,.04);for(const s of sides)p.part('bead',0xf08a4a,s*.285,0,.0,.04,.075,.075)
  },eyes:p=>eyes(p,.1,.015,.16,.065,mint,.15)},
  joints:[...sides.flatMap(s=>[.29,-.29].map((z,i)=>({name:'wheel-'+i+s,at:[s*.38,0,z] as [number,number,number],move:'roll' as const,on:'ground' as const,draw:(p:import('../../monsters/monster-sculpt.ts').Sculpture)=>{
    p.stroke(0x4a4f74,Array.from({length:13},(_,j)=>[0,.145*cos(j*PI/6),.145*sin(j*PI/6),.065] as Stroke),0x4a4f74,8);p.part('bead',gold,s*.03,0,0,.05,.08,.08);for(let j=0;j<4;j++)p.stroke(steel,[[s*.02,0,0,.02],[s*.02,.13*cos(j*PI/2),.13*sin(j*PI/2),.02]],steel,5)
   }}))),
   ...pair('grip','arm',[.27,.05,.36],(p,s)=>{p.stroke(0x9aa3c4,[[0,0,0,.035],[s*.09,.04,.14,.032],[s*.04,.0,.28,.035]],0x9aa3c4,6);for(const j of sides)p.stroke(gold,[[s*.04,0,.27,.03],[s*.04+j*.06,0,.34,.026],[s*.04+j*.02,0,.42,.005]],gold,6)})]},
 saucer:{y:0,air:true,rate:3.8,rough:.4,
  torso:p=>{
   upright(p,[[-.2,0,0],[-.18,.17,.17],[-.1,.34,.34],[-.02,.58,.58],[.03,.6,.6],[.1,.42,.42],[.15,.3,.3],[.13,0,0]],0xaab4d8,0xaab4d8,2)
   p.stroke(night,ring(.3,.15,.035),night,6);p.stroke(0x7f6bd6,ring(.59,.005,.035),0x7f6bd6,6);p.part('bead',mint,0,-.2,0,.13,.045,.13)
   upright(p,[[.1,.2,.18],[.2,.2,.18],[.27,.12,.11],[.29,0,0]],0x74cf8a,0x74cf8a)
  },
  head:{at:[0,.38,.02],scale:1.05,draw:p=>{
   skull(p,.235,.19,.2,0x8fe09a,0xc9f5bd,.72);smile(p,-.09,.205,.055);for(const s of sides){p.stroke(0x8fe09a,[[s*.1,.15,0,.026],[s*.17,.3,.02,.018],[s*.2,.37,.05,.02]],0x8fe09a,6);p.part('bead',0xffd65a,s*.2,.39,.055,.05,.05,.05);p.part('bead',0xffa3a3,s*.165,-.06,.15,.036,.022,.018)}
  },eyes:p=>eyes(p,.11,.01,.165,.085,0x6b56c9,.35)},
  joints:[solo('lamps','spin',[0,.005,0],p=>{for(let i=0;i<8;i++){const a=i*PI/4;p.part('bead',i%2?0xffd65a:mint,.52*cos(a),.055,.52*sin(a),.05,.04,.05)}}),
   ...pair('hand','arm',[.17,.2,.1],(p,s)=>p.stroke(0x8fe09a,[[0,0,0,.045],[s*.12,.05,.08,.04],[s*.19,.02,.15,.05]],0xc9f5bd,7)),
   ...pair('foot','still',[.26,-.14,0],(p,s)=>{p.stroke(night,[[0,.04,0,.03],[s*.08,-.12,0,.025]],night,6);p.part('bead',0x7f6bd6,s*.085,-.14,0,.06,.035,.06)})]},
 wolf:{y:.66,rate:5.4,
  torso:p=>{
   hide(p,[[-.7,0,.07,.07],[-.54,.21,-.16,.2],[-.2,.22,-.17,.22],[.14,.28,-.26,.3],[.4,.25,-.22,.32],[.56,0,.1,.1]],night,0x8f9ad6)
   for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=(i-4)*.42;vane(p,r?0x4a5196:0x5f68b4,0xb9c4ff,[.14*sin(a),.12+.12*cos(a),.36-.16*r],[.38*sin(a),.08+.4*cos(a),.12-.2*r],.12,.06)}
   for(const s of sides){p.stroke(0xfff0b0,Array.from({length:7},(_,j)=>{const a=-1.2+j*.4;return [s*.225,.05+.1*sin(a),-.3-.1*cos(a),.008+.022*cos(a)] as Stroke}),0xfff0b0,6)}
  },
  head:{at:[0,.36,.54],scale:1.25,draw:p=>{
   skull(p,.215,.175,.36,night,0xc3cbf5,.36);p.part('bead',ink,0,-.03,.395,.044,.036,.036);ears(p,.145,.24,-.04,.08,.17,night,0x9aa5e6,.22);smile(p,-.085,.33,.08,.011);brows(p,0x22264e,.115,.125,.19,.09,.05)
   for(const s of sides){for(let i=0;i<3;i++)vane(p,0x5f68b4,0xb9c4ff,[s*.14,-.02-.04*i,.06],[s*(.33-.03*i),-.06-.09*i,-.12],.07);p.stroke(ivory,[[s*.06,-.09,.3,.02],[s*.062,-.15,.315,.002]],ivory,6)}
   p.stroke(0xfff0b0,Array.from({length:7},(_,j)=>{const a=-1.25+j*.417;return [.052*sin(a),.155-.045*cos(a),.185+.02*cos(a),.006+.014*cos(a)] as Stroke}),0xfff0b0,6)
  },eyes:p=>eyes(p,.115,.04,.205,.062,0xffe06a)},
  joints:[...legs([[.19,.3],[.18,-.4]],.48,.085,night,0x8f9ad6),
   solo('tail','tail',[0,.12,-.62],p=>{p.stroke(night,[[0,0,.05,.09],[0,.05,-.2,.16],[0,.22,-.44,.17],[0,.48,-.56,.1],[0,.66,-.54,.006]],0xb9c4ff,10);for(let i=0;i<3;i++)p.star(0xfff0b0,(i-1)*.1,.3+.13*i,-.62+.02*i,.045)})]}
} satisfies Record<string,Plan>
