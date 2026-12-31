import {hide} from '../../../monsters/monster-hide.ts'
import {vane} from '../../../monsters/monster-vane.ts'
import {gold,ink,ivory,sides,white} from '../../../monsters/monster-species.ts'
import type {Sculpture,Stroke} from '../../../monsters/monster-sculpt.ts'
import {brows,curl,ears,eyes,legs,pair,skull,smile,solo,stilts,upright,type Plan} from '../kit.ts'

const {sin,cos,PI}=Math

const fire=0xff7a2e,glow=0xffd257,coal=0x3a2c3c,red=0xe0503f
const hoop=(r:number,y:number,k:number,z=0,n=13):Stroke[]=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/(n-1)),y,z+r*cos(i*2*PI/(n-1)),k])
export const heights={
 mole:{y:.34,rate:6,
  torso:p=>{
   hide(p,[[-.52,0,.03,.03],[-.4,.3,-.19,.26],[-.08,.39,-.25,.37],[.24,.35,-.23,.33],[.42,.2,-.12,.18],[.5,0,.02,.02]],0x5b4350,0xb98a78)
   for(const s of sides)p.stroke(0xd98b3a,[[s*.33,-.02,.18,.04],[s*.26,.26,.12,.04],[s*.1,.34,.08,.04]],0xd98b3a,6)
   for(let i=0;i<5;i++)p.part('rock',i%2?fire:coal,.22*sin(i*2.3),.31,-.05-i*.08,.07,.05,.07)
  },
  head:{at:[0,.05,.45],scale:1.16,draw:p=>{
   skull(p,.23,.18,.33,0x5b4350,0xb98a78,.3);p.part('bead',0xff8f8a,0,-.03,.37,.07,.055,.05)
   for(const s of sides)for(let i=0;i<2;i++)p.stroke(ivory,[[s*.06,-.05-.03*i,.31,.007],[s*.2,-.04-.06*i,.32,.002]],ivory,4)
   upright(p,[[.09,.255,.27,-.02],[.13,.245,.26,-.02],[.26,.17,.18,-.02],[.31,0,0,-.02]],0xf2b632,0xf2b632);p.stroke(0xf2b632,[[0,.1,.2,.05],[0,.09,.32,.03]],0xf2b632,7);p.part('cheeks',0x4a3b46,0,.2,.2,.07,.07,.05);p.part('bead',0xfff3b8,0,.2,.245,.05,.05,.025)
  },eyes:p=>eyes(p,.12,.015,.2,.05,fire)},
  joints:[...legs([[.2,-.26]],.22,.075,0x4a3543,0xe39a86,null),
   ...pair('claw','arm',[.3,-.05,.26],(p,s)=>{p.stroke(0x5b4350,[[0,0,0,.09],[s*.16,-.05,.12,.09]],0x4a3543,8);p.part('cheeks',0xe39a86,s*.2,-.07,.18,.12,.09,.11);for(let i=0;i<4;i++)p.stroke(ivory,[[s*.2+(i-1.5)*.055,-.06,.26,.032],[s*.2+(i-1.5)*.065,-.09,.42,.003]],ivory,6)}),
   solo('tail','tail',[0,.0,-.48],p=>p.stroke(0xe39a86,[[0,0,.04,.04],[0,.04,-.12,.03],[0,.1,-.2,.004]],0xe39a86,6))]},
 toad:{y:.3,rate:3.6,
  torso:p=>{
   hide(p,[[-.5,0,0,0],[-.38,.34,-.17,.24],[-.08,.47,-.24,.36],[.24,.45,-.23,.3],[.42,.3,-.14,.18],[.5,0,0,0]],0x7a3f3c,0xf0b070)
   for(const [x,z,k] of [[0,-.1,1],[-.25,.05,.6],[.25,.02,.62],[.1,-.33,.5]] as const){upright(p,[[.26,.17*k,.17*k,z],[.26+.13*k,.11*k,.11*k,z],[.26+.13*k,.07*k,.07*k,z],[.26+.08*k,0,0,z]].map(r=>r as [number,number,number,number]),coal,coal);p.part('bead',glow,x,.26+.1*k,z,.075*k,.04*k,.075*k)
    if(x)p.part('cheeks',coal,x,.27,z,.15*k,.11*k,.15*k)}
   for(let i=0;i<6;i++)p.part('bead',i%2?fire:glow,.4*sin(i*1.9+.4),.08+.07*cos(i*3),.2-i*.1,.045,.045,.045)
  },
  head:{at:[0,.1,.36],scale:1.1,draw:p=>{skull(p,.34,.18,.24,0x7a3f3c,0xf0b070,.75);for(const s of sides)p.part('cheeks',0x8f4c46,s*.2,.17,.03,.12,.12,.12);p.stroke(ink,[[-.29,-.01,.14,.006],[-.15,-.065,.235,.012],[0,-.075,.262,.013],[.15,-.065,.235,.012],[.29,-.01,.14,.006]],ink,5)},eyes:p=>eyes(p,.205,.19,.11,.08,glow,.3)},
  joints:[...legs([[.33,.2]],.2,.065,0x7a3f3c,0xf0b070,fire,true),...pair('haunch','leg',[.36,0,-.24],(p,s)=>{p.part('cheeks',0x7a3f3c,s*.03,.22,0,.15,.19,.2);p.stroke(0x6a3432,[[s*.05,.12,.02,.07],[s*.08,.06,.16,.055]],0xf0b070,7);for(let i=0;i<3;i++)p.part('bead',fire,s*.08+(i-1)*.06,.03,.24,.035,.03,.06)},'ground').map((j,i)=>({...j,sign:i?1:-1}))]},
 bat:{y:0,air:true,rate:9,
  torso:p=>{p.part('cheeks',0x51384f,0,0,-.03,.28,.3,.27);p.part('cheeks',fire,0,-.05,.1,.19,.2,.15);for(const s of sides)p.stroke(0x3c2a3e,[[s*.1,-.24,0,.04],[s*.11,-.36,.05,.03]],glow,6)},
  head:{at:[0,.17,.12],scale:1.12,draw:p=>{skull(p,.235,.19,.2,0x51384f,0x51384f,.6);ears(p,.16,.25,-.04,.11,.19,0x51384f,fire,.32);p.part('claw',ink,0,-.02,.225,.03,.02,.018);smile(p,-.075,.2,.07);for(const s of sides)p.stroke(white,[[s*.045,-.07,.2,.017],[s*.047,-.13,.205,.002]],white,5)},eyes:p=>eyes(p,.11,.025,.165,.068,glow)},
  joints:[...pair('wing','wing',[.22,.05,-.04],(p,s)=>{
    p.surface(12,8,(u,t)=>({x:s*.85*t,y:.2*sin(t*PI*.8)+.02-(u*(.34+.07*cos(t*PI*6))),z:-.05-.1*t+.05*u}) as never,(u,t)=>u<.1||t>.93?0x3c2a3e:u>.72?glow:fire)
    p.stroke(0x3c2a3e,[[0,.02,-.04,.04],[s*.32,.2,-.09,.035],[s*.62,.17,-.12,.026],[s*.87,-.02,-.15,.006]],0x3c2a3e,6);for(const f of [.4,.68])p.stroke(0x3c2a3e,[[s*.85*f,.18*sin(f*PI*.8)+.01,-.05-.1*f,.02],[s*.85*f,-.22,-.02-.08*f,.004]],0x3c2a3e,5)
   }),solo('tail','tail',[0,-.18,-.24],p=>p.stroke(0x51384f,[[0,0,.04,.045],[0,-.05,-.16,.03],[0,.05,-.29,.04],[0,.2,-.32,.003]],glow,7))]},
 phoenix:{y:0,air:true,rate:4.4,
  torso:p=>{hide(p,[[-.56,0,.05,.05],[-.38,.17,-.12,.16],[-.05,.28,-.24,.25],[.24,.25,-.2,.3],[.42,.14,.02,.32],[.5,0,.2,.2]],0xd8432f,glow);for(let i=0;i<7;i++){const a=(i-3)*.42;vane(p,i%2?glow:fire,0xfff0b0,[.12*sin(a),.12,.3],[.3*sin(a),-.13-.06*cos(a),.38],.075,.05)}
   for(const s of sides)p.stroke(gold,[[s*.09,-.18,0,.03],[s*.1,-.32,-.05,.024],[s*.1,-.36,.05,.006]],gold,6)},
  head:{at:[0,.36,.42],scale:1.14,draw:p=>{skull(p,.19,.17,.21,0xd8432f,glow,.6);p.stroke(gold,[[0,-.02,.17,.06],[0,-.02,.3,.042],[0,-.1,.37,.004]],0xd98b22,8);for(let i=-2;i<=2;i++)p.stroke(i%2?glow:fire,[[i*.025,.13,-.03,.035],[i*.07,.32+.04*(2-Math.abs(i)),-.1,.035],[i*.13,.42+.07*(2-Math.abs(i)),-.28,.003]],0xfff0b0,6)},eyes:p=>eyes(p,.115,.035,.13,.062,glow,.5)},
  joints:[...pair('wing','wing',[.21,.1,.06],(p,s)=>{for(let i=0;i<8;i++)vane(p,i<3?0xd8432f:i%2?fire:0xe9632c,i%2?0xfff0b0:glow,[0,0,-.05*i],[s*(1.12-.09*i),.36-.09*i,-.02-.12*i],.13,.1,true);for(let i=0;i<4;i++)vane(p,0xb8332c,fire,[0,.03,.02-.05*i],[s*(.6-.07*i),.24-.05*i,-.02-.1*i],.11,.08,true);p.stroke(0xd8432f,[[0,0,.05,.08],[s*.45,.2,.05,.065],[s*.9,.33,-.03,.006]],glow)}),
   solo('tail','tail',[0,.05,-.5],p=>{for(let i=-2;i<=2;i++){p.stroke(i%2?fire:0xd8432f,[[i*.03,0,.06,.045],[i*.12,-.06,-.32,.04],[i*.2,.04,-.68,.03],[i*.24,.2+.03*i*i,-.9,.02]],glow,7);p.part('bead',glow,i*.24,.21+.03*i*i,-.92,.075,.095,.04);p.part('bead',red,i*.24,.21+.03*i*i,-.9,.04,.05,.04)}})]},
 balloon:{y:0,air:true,rate:2.6,sway:.05,
  torso:p=>{
   p.surface(20,9,(u,t)=>{const a=u*2*PI,q=t*PI,r=.52*sin(q)**.8*(t<.35?.72+.8*t:1);return {x:r*sin(a),y:.12+.98*(1-cos(q))/2,z:r*cos(a)} as never},u=>[0xf27d7a,0xfff3d6,0x67b7dc,0xfff3d6][Math.floor(u*8)%4]!)
   for(let i=0;i<4;i++){const a=PI/4+i*PI/2;p.stroke(0x9a6a42,[[.2*sin(a),-.16,.2*cos(a),.016],[.2*sin(a),.24,.2*cos(a),.016]],0x9a6a42,5)}
   upright(p,[[-.42,.0,.0],[-.42,.19,.19],[-.2,.25,.25],[-.14,.27,.27],[-.14,.22,.22],[-.26,.18,.18]],0xb77a45,0xb77a45);p.stroke(0x8a5830,hoop(.25,-.15,.035),0x8a5830,6);p.stroke(0x8a5830,hoop(.215,-.31,.024),0x8a5830,6)
   for(const s of sides)p.part('bead',0xe8c06a,s*.27,-.27,.04,.07,.1,.08)
  },
  head:{at:[0,-.06,.1],scale:.94,draw:p=>{skull(p,.22,.19,.2,white,white,.6);p.part('bead',0xff9aa8,0,-.02,.225,.032,.024,.02);smile(p,-.07,.21,.055);for(const s of sides){p.part('bead',0xffb7c0,s*.15,-.06,.15,.042,.026,.02);p.stroke(white,[[s*.09,.13,-.02,.055],[s*.2,.27,-.02,.065],[s*.33,.24,.02,.05],[s*.38,.12,.05,.02]],white,8)}
   p.stroke(0x7a5236,hoop(.225,.1,.022,-.02),0x7a5236,5);for(const s of sides)p.part('bead',0x67b7dc,s*.075,.13,.19,.06,.045,.025)},eyes:p=>eyes(p,.105,.0,.17,.064,0x67b7dc)},
  joints:[...pair('paw','arm',[.17,-.14,.21],(p,s)=>{p.stroke(white,[[0,-.05,-.04,.05],[s*.02,.02,.05,.055],[s*.01,-.04,.09,.05]],white,7)}),solo('flag','tail',[0,1.08,0],p=>{p.stroke(0x9a6a42,[[0,-.03,0,.018],[0,.2,0,.014]],0x9a6a42,5);vane(p,0xf27d7a,glow,[0,.15,0],[0,.13,-.3],.07,.03)})]},
 pinwheel:{y:0,air:true,rate:5,
  torso:p=>{upright(p,[[-.42,0,0],[-.38,.12,.11],[-.18,.2,.18],[.02,.15,.14],[.1,0,0]],0x8bd3c7,white,.55);for(const s of sides)p.stroke(0x8bd3c7,[[s*.08,-.34,0,.045],[s*.09,-.47,.04,.05]],white,7)},
  head:{at:[0,.2,.06],scale:1.05,draw:p=>{skull(p,.23,.2,.2,0xfff3e0,white,.7);smile(p,-.08,.2,.065);for(const s of sides)p.part('bead',0xffb09a,s*.16,-.055,.15,.042,.026,.02);p.part('cheeks',0x4fb0a5,0,.1,-.05,.24,.15,.22);p.stroke(0x4fb0a5,[[0,.2,-.05,.05],[.04,.33,-.09,.03],[.12,.36,-.1,.028]],glow,6)},eyes:p=>eyes(p,.105,.0,.165,.066,0x2f8f86)},
  joints:[...pair('hand','arm',[.15,-.08,.05],(p,s)=>p.stroke(0xfff3e0,[[0,0,0,.05],[s*.13,-.04,.05,.045],[s*.2,.05,.1,.05]],white,7)),
   {...solo('sails','roll',[0,.1,-.24],p=>{for(let i=0;i<4;i++){const a=i*PI/2,c=[0xf27d7a,glow,0x67b7dc,0x9ad36f][i]!;for(const k of [0,1])vane(p,k?c:white,c,[0,0,0],[.72*cos(a+k*.42),.72*sin(a+k*.42),k*.1],.17,.06)}p.part('bead',gold,0,0,.05,.08,.08,.06)}),name:'sails'}]},
 seal:{y:.32,rate:4,
  torso:p=>{hide(p,[[-.72,0,-.06,-.06],[-.55,.17,-.2,.05],[-.2,.34,-.25,.24],[.14,.37,-.25,.34],[.36,.26,-.2,.36],[.5,0,.12,.12]],0xdfe9fb,white);for(let i=0;i<7;i++)p.part('bead',i%2?0xb9cdf0:0xc9d9f6,.24*sin(i*2.1),.24-.02*i,.1-i*.08,.06,.03,.06);for(let i=0;i<6;i++){const a=i*PI/3;p.part('bead',white,.44*sin(a),-.18,-.05+.5*cos(a),.17,.1,.17)}},
  head:{at:[0,.26,.36],scale:1.18,draw:p=>{skull(p,.24,.2,.23,0xdfe9fb,white,.7);for(const s of sides){p.part('bead',white,s*.05,-.05,.225,.07,.055,.05);for(let i=0;i<3;i++)p.stroke(0x8fa3cf,[[s*.09,-.04-.02*i,.25,.006],[s*.26,-.01-.05*i,.22,.002]],0x8fa3cf,4);p.part('bead',0xffb7c4,s*.18,-.045,.15,.04,.024,.02)}p.part('bead',ink,0,-.015,.275,.034,.024,.02)},eyes:p=>eyes(p,.115,.045,.185,.076,0x5f88d8)},
  joints:[...pair('fin','arm',[.31,-.08,.18],(p,s)=>{for(let i=0;i<4;i++)vane(p,0xb9cdf0,0xdfe9fb,[0,0,0],[s*(.34-.03*i),-.1,.12-.1*i],.09,.03,true)}),{...solo('tail','tail',[0,-.1,-.64],p=>{for(const s of sides)for(let i=0;i<3;i++)vane(p,0xb9cdf0,0xdfe9fb,[0,0,.05],[s*(.12+.1*i),.03,-.36+.05*i],.09,.03,true)}),s:-.4},
   solo('puff','still',[0,0,0],p=>{for(let i=0;i<9;i++){const a=i*PI*2/9;p.part('cheeks',i%2?white:0xe4edff,.42*sin(a),.12,-.08+.56*cos(a),.2,.12,.2)}},'ground')]},
 castle:{y:.52,rate:2.4,
  torso:p=>{
   hide(p,[[-.78,0,0,0],[-.6,.5,-.2,.16],[0,.62,-.26,.2],[.5,.48,-.2,.15],[.68,0,0,0]],0x8fb0dc,0xf2ead2);upright(p,[[.02,.66,.74],[.12,.67,.75],[.28,.56,.63],[.4,.4,.45],[.42,0,0]],0x6d8fc4,0x6d8fc4)
   for(let i=0;i<10;i++){const a=i*PI/5;p.part('bead',white,.6*sin(a),.14,.68*cos(a),.19,.12,.18)}
   const tower=(x:number,z:number,h:number,r:number)=>{p.stroke(0xf4ecdb,[[x,.32,z,r],[x,.38+h,z,r]],0xf4ecdb,10);p.stroke(0xe0d3bb,[[x,.36+h,z,r*1.2],[x,.42+h,z,r*1.22]],0xe0d3bb,10);p.stroke(0xe8655c,[[x,.41+h,z,r*1.32],[x,.41+h+r*1.6,z,r*.62],[x,.41+h+r*2.9,z,.004]],0xe8655c,10);p.part('bead',0x4a5f8f,x,.36+h*.6,z+r*.96,r*.32,r*.5,.02)}
   tower(0,-.05,.42,.17);tower(-.29,.16,.18,.115);tower(.29,.16,.2,.115);tower(-.24,-.34,.2,.11);tower(.25,-.32,.16,.11)
   for(const s of sides)p.stroke(0xe0d3bb,[[s*.2,.42,.23,.06],[0,.42,.3,.06]],0xe0d3bb,6);p.part('bead',0x7a5236,0,.44,.33,.07,.1,.05)
  },
  head:{at:[0,.06,.82],scale:1.3,draw:p=>{skull(p,.23,.19,.26,0x9fc0e8,0xf2ead2,.62);p.stroke(0x9fc0e8,[[0,-.03,-.12,.16],[0,-.05,-.34,.15]],0x9fc0e8,9);smile(p,-.07,.275,.09,.011);brows(p,white,.12,.15,.19,.1,.03);for(const s of sides)p.part('bead',0xffb7c4,s*.18,-.05,.17,.045,.026,.02)},eyes:p=>eyes(p,.12,.045,.2,.064,0x4f77c0)},
  joints:[...legs([[.42,.4],[.42,-.42]],.34,.15,0x8fb0dc,0x7393c6,0xf2ead2),solo('tail','tail',[0,.0,-.74],p=>p.stroke(0x8fb0dc,[[0,0,.06,.09],[0,-.03,-.14,.05],[0,.02,-.26,.004]],0x8fb0dc,8)),solo('flag','tail',[0,1.22,-.05],p=>{p.stroke(0x7a5236,[[0,-.06,0,.018],[0,.2,0,.014]],0x7a5236,5);vane(p,gold,0xfff0b8,[0,.15,0],[0,.13,-.28],.07,.03)})]}
} satisfies Record<string,Plan>
