import {hide} from '../../../monsters/monster-hide.ts'
import {vane} from '../../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides,white} from '../../../monsters/monster-species.ts'
import type {Sculpture,Stroke} from '../../../monsters/monster-sculpt.ts'
import {brows,curl,ears,eyes,legs,pair,skull,smile,solo,stilts,upright,type Plan} from '../kit.ts'

const {sin,cos,PI}=Math
const coral=0xff7f7a,tan=0xd9a05e,blue=0x2f6fb0
export const depths={
 seahorse:{y:0,air:true,rate:3.2,sway:.06,
  torso:p=>{
   p.stroke(0xf6a23c,[[0,.3,.0,.16],[0,.12,.09,.24],[0,-.12,.07,.21],[0,-.34,-.05,.14],[0,-.52,-.1,.09]],0xf6a23c,12)
   for(let i=0;i<6;i++){const y=.24-i*.115;p.stroke(0xffe0a0,[[-.13,y,.2-.03*Math.abs(i-1.5),.02],[0,y-.02,.32-.045*Math.abs(i-1.5),.026],[.13,y,.2-.03*Math.abs(i-1.5),.02]],0xffe0a0,5)}
   for(let i=0;i<5;i++)p.stroke(coral,[[0,.3-i*.13,-.08,.05],[0,.33-i*.13,-.24+.02*i,.004]],0xffd1a8,6)
  },
  head:{at:[0,.44,.06],scale:1.1,draw:p=>{skull(p,.2,.18,.2,0xf6a23c,0xffe0a0,.6);p.stroke(0xf6a23c,[[0,-.04,.15,.085],[0,-.06,.3,.055],[0,-.06,.4,.06]],0xffe0a0,8);p.part('bead',ink,0,-.06,.45,.028,.03,.012);for(let i=-1;i<=1;i++)p.stroke(coral,[[i*.07,.14,0,.045],[i*.12,.27+(i?0:.07),-.03,.004]],0xffd1a8,6);for(const s of sides)p.part('bead',0xff8f7a,s*.15,-.05,.12,.04,.026,.02)},eyes:p=>eyes(p,.125,.035,.13,.068,0x3aa6a0,.45)},
  joints:[...pair('fin','wing',[.17,.12,-.02],(p,s)=>{for(let i=0;i<4;i++)vane(p,coral,0xffd1a8,[0,0,0],[s*.25,.16-.11*i,-.09],.06,.03)}),
   solo('tail','tail',[0,-.5,-.1],p=>p.stroke(0xf6a23c,curl(1.35,.19,.03,.085,.02,(a,r)=>[0,-.12-r*cos(a)*-1-.07,.12-r*cos(a-PI/2)-.12] as [number,number,number],16),0xffe0a0,8))]},
 urchin:{y:.475,rate:5,
  torso:p=>{p.part('cheeks',0x5a3f7c,0,0,0,.36,.34,.35)
   for(let i=0;i<54;i++){const y=1-2*(i+.5)/54,r=Math.sqrt(1-y*y),a=i*2.4,x=r*sin(a),z=r*cos(a);if(z>.55&&Math.abs(x)<.62&&y<.55&&y>-.6||y<-.72)continue;p.stroke(i%3?0x6d4c96:0x8c62b8,[[x*.3,y*.3,z*.3,.055],[x*.48,y*.48,z*.48,.036],[x*.68,y*.68,z*.68,.003]],i%2?0xf2a6d8:0xc9a2f0,5)}},
  head:{at:[0,.0,.24],scale:1.06,draw:p=>{p.part('cheeks',0xf5c8e0,0,-.01,.02,.24,.21,.15);smile(p,-.08,.16,.06);for(const s of sides)p.part('bead',0xf28bb4,s*.165,-.065,.115,.042,.026,.02)},eyes:p=>eyes(p,.1,.02,.13,.07,0x8c62b8)},
  joints:[...legs([[.17,.1],[.15,-.15]],.18,.06,0x5a3f7c,0xf2a6d8,null)]},
 otter:{y:0,air:true,rate:4,sway:.05,
  torso:p=>{hide(p,[[-.62,.06,-.06,.06],[-.42,.22,-.16,.17],[-.08,.29,-.2,.24],[.22,.27,-.18,.24],[.4,.17,-.08,.18],[.48,0,.05,.05]],0x8a5f45,0x8a5f45);p.part('cheeks',0xe9cfa8,0,.13,-.02,.2,.13,.34);p.part('shield',0xffc27d,0,.33,.07,.17,.17,.09,0,-1.35);for(let i=-2;i<=2;i++)p.stroke(coral,[[0,.375,-.05,.02],[i*.05,.4,.08,.02],[i*.075,.37,.2,.012]],coral,5)},
  head:{at:[0,.17,.45],scale:1.12,draw:p=>{skull(p,.235,.19,.2,0x8a5f45,0xe9cfa8,.7);p.part('cheeks',0xf3dfc0,0,-.05,.14,.16,.1,.1);p.part('bead',ink,0,.0,.245,.05,.036,.026);smile(p,-.075,.235,.06);for(const s of sides){p.part('bead',0x6f4a36,s*.19,.13,-.03,.06,.06,.035);for(let i=0;i<2;i++)p.stroke(white,[[s*.09,-.04-.03*i,.22,.006],[s*.27,-.02-.06*i,.18,.002]],white,4)}},eyes:p=>eyes(p,.115,.05,.165,.062,blue)},
  joints:[...pair('paw','arm',[.2,.12,.2],(p,s)=>p.stroke(0x8a5f45,[[0,0,0,.075],[-s*.02,.13,-.03,.07],[-s*.09,.22,-.09,.065]],0x6f4a36,8)),...pair('foot','arm',[.13,.02,-.5],(p,s)=>{p.stroke(0x8a5f45,[[0,0,.04,.07],[s*.07,.03,-.12,.06]],0x6f4a36,7);for(let i=-1;i<=1;i++)p.part('bead',0x6f4a36,s*.08+i*.045,.05,-.2,.035,.03,.07)}),solo('tail','tail',[0,-.0,-.56],p=>p.stroke(0x8a5f45,[[0,0,.06,.09],[0,.0,-.2,.085],[0,.06,-.42,.02]],0x6f4a36,8))]},
 dragonking:{y:0,air:true,rate:2.8,sway:.06,rough:.55,
  torso:p=>{
   const spine:Stroke[]=[[0,.2,.52,.27],[0,-.02,.24,.32],[0,-.12,-.12,.31],[0,.04,-.46,.25],[0,.1,-.78,.18]]
   p.stroke(0x2f7fa6,spine,0x2f7fa6,14);p.stroke(0xf4dfa0,spine.map(([x,y,z,r])=>[x,y-r*.24,z+.02,r*.86] as Stroke),0xf4dfa0,12)
   for(let i=0;i<9;i++){const t=i/8,z=.5-t*1.2,y=[.42,.36,.29,.24,.2,.22,.27,.3,.29][i]!;p.stroke(coral,[[0,y-.05,z,.06],[0,y+.19,z-.12,.004]],0xffd6a0,6)}
   for(let i=0;i<14;i++)for(const s of sides){const z=.4-.08*i;p.part('bead',i%2?0x52b0c8:0x276a90,s*(.27-.1*Math.max(0,-.2-z)),.02+.06*(i%2)+(z>.2?.08:0),z,.03,.055,.055)}
  },
  head:{at:[0,.42,.68],scale:1.3,draw:p=>{
   skull(p,.25,.19,.35,0x2f7fa6,0xf4dfa0,.5);smile(p,-.08,.35,.1,.012);brows(p,white,.13,.15,.2,.12,.05);p.part('cheeks',0x52b0c8,0,-.0,.31,.13,.075,.09);for(const s of sides){p.part('bead',ink,s*.05,.045,.385,.018,.015,.012)
    p.stroke(gold,[[s*.09,.13,-.03,.045],[s*.16,.34,-.13,.036],[s*.22,.5,-.11,.004]],white,7);p.stroke(gold,[[s*.14,.28,-.1,.028],[s*.28,.36,-.04,.004]],white,6)
    p.stroke(0xf7a83e,[[s*.1,-.02,.33,.022],[s*.3,.03,.42,.017],[s*.42,-.12,.36,.013],[s*.52,-.05,.22,.002]],gold,6);for(let i=0;i<4;i++)vane(p,coral,0xffd6a0,[s*.18,.08-.07*i,-.06],[s*(.42-.03*i),.16-.14*i,-.3],.065,.03)}
   for(let i=-1;i<=1;i++)p.part('crystal',i?coral:gold,i*.09,.21+(i?0:.05),.06,.045,i?.09:.13,.045,-i*.2);p.stroke(white,[[0,-.13,.24,.06],[0,-.27,.26,.045],[0,-.4,.2,.003]],white,7)
  },eyes:p=>eyes(p,.135,.05,.2,.068,gold,.4)},
  joints:[...pair('claw','arm',[.26,-.12,.26],(p,s)=>{p.stroke(0x2f7fa6,[[0,.03,0,.1],[s*.17,-.13,.05,.08],[s*.17,-.25,.19,.06]],0x276a90,8);for(let i=-1;i<=1;i++)p.stroke(gold,[[s*.17+i*.045,-.25,.22,.03],[s*.17+i*.07,-.32,.35,.003]],gold,5);if(s>0){p.part('bead',0x9ff0e4,s*.17,-.31,.32,.1,.1,.1)}}),
   ...pair('hind','arm',[.2,-.02,-.42],(p,s)=>{p.stroke(0x2f7fa6,[[0,.02,0,.09],[s*.15,-.13,-.06,.07],[s*.16,-.25,.05,.05]],0x276a90,8);for(let i=-1;i<=1;i++)p.stroke(gold,[[s*.16+i*.04,-.25,.07,.025],[s*.16+i*.06,-.31,.17,.003]],gold,5)}),
   solo('tail','tail',[0,.1,-.74],p=>{p.stroke(0x2f7fa6,[[0,0,.06,.18],[.06,.08,-.24,.14],[-.05,.26,-.44,.1],[0,.46,-.56,.05]],0x2f7fa6,10);for(let i=-2;i<=2;i++)vane(p,coral,0xffd6a0,[0,.42,-.54],[i*.14,.82-.05*i*i,-.66-.04*Math.abs(i)],.085,.04)})]},
 mummycat:{y:.35,rate:7,
  torso:p=>{hide(p,[[-.44,0,.04,.04],[-.32,.2,-.16,.2],[-.02,.25,-.2,.23],[.22,.23,-.18,.26],[.36,0,.06,.06]],0xf1e4c4,0xf1e4c4);for(let i=0;i<6;i++){const z=-.28+i*.1,k=.9+.12*sin(i*.55);p.stroke(i%2?0xd8c398:0xfff6de,Array.from({length:13},(_,j)=>[.245*k*sin(j*PI/6),.02+.215*k*cos(j*PI/6),z+.05*sin(j*PI/6+i),.022] as Stroke),i%2?0xd8c398:0xfff6de,5)}},
  head:{at:[0,.24,.3],scale:1.2,draw:p=>{skull(p,.255,.2,.19,0xf1e4c4,0xf1e4c4,.75);p.part('cheeks',0x4c3a46,0,.02,.13,.215,.085,.09);ears(p,.16,.23,-.02,.1,.14,0xf1e4c4,0xf2a6a0,.24);for(const [y,z,t] of [[.13,.03,.1],[-.09,.05,-.12]] as const)p.stroke(0xd8c398,Array.from({length:9},(_,j)=>{const a=(j-4)*.38;return [.255*sin(a),y+t*sin(a),z+.165*cos(a),.022] as Stroke}),0xd8c398,5);p.part('claw',0xf28b8b,0,-.045,.225,.026,.02,.02,PI);smile(p,-.085,.205,.05);p.part('bead',gold,0,.17,.17,.05,.05,.03);p.part('bead',0x3aa6a0,0,.17,.195,.03,.03,.02)},eyes:p=>eyes(p,.105,.025,.185,.062,0x5fe0c0)},
  joints:[...legs([[.13,.17],[.14,-.2]],.24,.062,0xf1e4c4,0xd8c398,null),solo('tail','tail',[0,.1,-.36],p=>{p.stroke(0xf1e4c4,[[0,0,.05,.055],[0,.1,-.14,.05],[.04,.32,-.18,.045],[.12,.45,-.1,.02]],0xf1e4c4,7);p.stroke(0xd8c398,[[.1,.42,-.12,.02],[.24,.36,-.2,.022],[.28,.2,-.24,.004]],0xfff6de,5)})]},
 jargecko:{y:.3,rate:6,
  torso:p=>{upright(p,[[-.14,.2,.2],[-.08,.29,.29],[.12,.42,.42],[.32,.41,.41],[.46,.27,.27],[.5,.24,.24],[.56,.3,.3],[.59,.3,.3],[.57,.22,.22],[.44,.19,.19],[.42,0,0]],0xc9743f,0xc9743f,2,18);for(const [y,r,c] of [[.1,.425,0x3aa6a0],[.33,.42,0xf2d08a]] as const)p.stroke(c,Array.from({length:17},(_,i)=>[r*sin(i*PI/8),y,r*cos(i*PI/8),.026] as Stroke),c,5);for(let i=0;i<8;i++){const a=i*PI/4;p.part('crystal',0xf2d08a,.425*sin(a),.215,.425*cos(a),.045,.065,.045)}},
  head:{at:[0,.72,.05],scale:1.1,draw:p=>{p.stroke(0x7cc36a,[[0,-.3,-.04,.13],[0,-.1,-.02,.13]],0x7cc36a,9);skull(p,.25,.17,.24,0x7cc36a,0xf5eeb4,.75);smile(p,-.06,.265,.13);for(const s of sides)p.part('cheeks',0x7cc36a,s*.17,.15,.05,.1,.1,.1);for(let i=0;i<5;i++)p.part('bead',0xf6a23c,.07*sin(i*2.4),.165-.012*i,-.02-.03*i,.03,.015,.03)},eyes:p=>eyes(p,.18,.165,.11,.076,0xf6a23c,.4)},
  joints:[...legs([[.17,.12],[.17,-.14]],.16,.06,0x7cc36a,0x5da552,0xf5eeb4,true),...pair('hand','arm',[.23,.56,.17],(p,s)=>{p.stroke(0x7cc36a,[[0,-.08,-.08,.05],[s*.03,.05,.05,.055],[s*.04,-.03,.13,.05]],0x7cc36a,7);for(let i=-1;i<=1;i++)p.part('bead',0xf5eeb4,s*.04+i*.04,-.05,.165,.024,.03,.022)}),solo('tail','tail',[0,.02,-.34],p=>p.stroke(0x7cc36a,[[0,0,.1,.07],[0,.0,-.12,.065],[.08,.12,-.3,.05],[.02,.28,-.32,.012]],0xf6a23c,8))]},
 roller:{y:.33,rate:6,rough:.45,
  torso:p=>{hide(p,[[-.5,0,.02,.02],[-.38,.27,-.12,.2],[-.08,.36,-.16,.32],[.16,.31,-.14,.26],[.3,0,.02,.02]],0x2f5f8f,0x24405f);p.stroke(0x1c3350,[[0,.28,.1,.016],[0,.335,-.1,.016],[0,.2,-.4,.012]],0x1c3350,5);for(const s of sides)p.stroke(gold,[[s*.2,.24,.08,.018],[s*.27,.2,-.12,.018],[s*.16,.16,-.36,.004]],gold,5)},
  head:{at:[0,.05,.3],scale:1.08,draw:p=>{skull(p,.24,.15,.18,0x3b74a8,0xf0c890,.75);smile(p,-.05,.205,.06);for(const s of sides){p.stroke(0x2f5f8f,[[s*.09,.12,.04,.034],[s*.17,.27,.1,.024],[s*.27,.3,.12,.018]],0x2f5f8f,6);for(let i=-1;i<=1;i++)p.stroke(gold,[[s*.26,.3,.12,.02],[s*.35,.32+i*.06,.13,.012]],gold,5)}p.part('crystal',gold,0,.18,.08,.05,.09,.05)},eyes:p=>eyes(p,.12,.035,.145,.07,gold)},
  joints:[...stilts([.1,-.12,-.32],.22,.3,.28,0x24405f,gold),{...solo('ball','roll',[0,.025,.9],p=>{p.part('cheeks',0xc89055,0,0,0,.36,.36,.36);for(let i=0;i<26;i++){const y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),a=i*2.4;p.part('bead',i%3?0xa86f3c:0xe7bd7c,.33*r*sin(a),.33*y,.33*r*cos(a),.075,.075,.075)}},'ground')},...pair('push','arm',[.17,.07,.32],(p,s)=>p.stroke(0x24405f,[[0,0,0,.045],[s*.09,.09,.09,.04],[s*.06,.16,.2,.03]],gold,6))]},
 anubis:{y:.72,rate:4,rough:.6,
  torso:p=>{upright(p,[[-.14,.2,.17],[0,.24,.2],[.2,.24,.19],[.42,.35,.24,.02],[.58,.33,.21,.02],[.66,.14,.13,.02],[.7,0,0,.02]],0x3a3550,0x3a3550,2);upright(p,[[-.42,.36,.3],[-.1,.29,.245],[.04,.27,.23],[.05,0,0]],white,gold,.86);p.stroke(gold,Array.from({length:13},(_,i)=>[.262*sin(i*PI/6),.04,.222*cos(i*PI/6),.034] as Stroke),gold,6)
   for(let j=0;j<3;j++)p.stroke([gold,0x2f8fb0,0xe0553f][j]!,Array.from({length:15},(_,i)=>{const a=i*PI/7;return [(.2+.065*j)*sin(a),.645-.05*j,.02+(.17+.035*j)*cos(a),.036] as Stroke}),[gold,0x2f8fb0,0xe0553f][j]!,6);p.part('crystal',0x3fd0b8,0,.44,.25,.06,.08,.04)
   p.surface(6,5,(u,t)=>({x:(u-.5)*.17,y:.03-.42*t,z:.245+.075*t}) as never,(u,t)=>Math.floor(t*5)%2?0x2f8fb0:gold)},
  head:{at:[0,.86,.1],scale:1.26,draw:p=>{p.stroke(0x3a3550,[[0,-.22,-.04,.12],[0,-.05,-.02,.13]],0x3a3550,9);skull(p,.19,.16,.4,0x3a3550,0x4d4768,.32);p.part('bead',ink,0,-.0,.43,.045,.036,.03);smile(p,-.07,.36,.05);ears(p,.12,.31,-.05,.07,.23,0x3a3550,gold,.14);for(const s of sides){p.stroke(gold,[[s*.05,.05,.24,.012],[s*.15,.08,.17,.016],[s*.24,.0,.04,.012]],gold,5);for(let i=0;i<4;i++)p.stroke(i%2?gold:0x2f8fb0,[[s*.17,.1-.0*i,-.1+.03*i,.045],[s*.24,-.08,-.06+.03*i,.055],[s*.2,-.32,.0+.03*i,.045]],i%2?gold:0x2f8fb0,6)}for(let i=-1;i<=1;i++)p.part('crystal',i?0x3fd0b8:gold,i*.07,.18,.1,.035,i?.06:.1,.035)},eyes:p=>eyes(p,.105,.045,.185,.056,gold,.45)},
  joints:[...legs([[.15,0]],.44,.088,0x3a3550,0x3a3550,gold,true),...pair('arm','arm',[.36,.52,.04],(p,s)=>{
    p.stroke(0x3a3550,[[0,0,0,.105],[s*.12,-.2,.05,.085],[s*.13,-.34,.24,.075]],0x3a3550,9);p.stroke(gold,[[s*.135,-.29,.15,.09],[s*.13,-.325,.21,.088]],gold,9);if(s<0)return
    p.stroke(gold,[[.13,-1.0,.3,.028],[.13,-.3,.3,.03],[.13,.42,.3,.028]],gold,7);p.stroke(0x2f8fb0,Array.from({length:12},(_,i)=>[.13+.1*sin(i*PI/5.5),.55-.13*cos(i*PI/5.5),.3,.03] as Stroke),0x2f8fb0,6);p.part('crystal',0x3fd0b8,.13,.55,.3,.05,.08,.05)
   }),
   solo('tail','tail',[0,-.06,-.22],p=>p.stroke(0x3a3550,[[0,0,.06,.05],[0,-.08,-.2,.055],[0,-.02,-.42,.06],[0,.12,-.55,.005]],gold,7))]}
} satisfies Record<string,Plan>
