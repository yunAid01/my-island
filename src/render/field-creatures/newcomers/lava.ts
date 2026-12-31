import {hide} from '../../monsters/monster-hide.ts'
import {ink,ivory,sides} from '../../monsters/monster-species.ts'
import {brows,curl,ears,eyes,legs,pair,skull,smile,solo,stilts,upright,type Plan} from './kit.ts'

const {sin,cos,PI}=Math,fire=0xff7a2e,glow=0xffd257,coal=0x3a2c3c
export const lava={
 snail:{y:.3,rate:2.4,sway:.012,
  torso:p=>{
   p.part('cheeks',0x6b4450,0,.36,-.2,.33,.42,.42)
   for(const s of sides)p.stroke(0x4b3342,curl(1.7,.36,.03,.12,.05,(a,r,t)=>[s*(.17+.2*t),.37+r*sin(a-.6),-.2-r*cos(a-.6)],20),0xe8622c,8)
   for(let i=0;i<6;i++){const a=.35+i*.5;p.part('rock',i%2?fire:0x4b3342,0,.4+.41*sin(a),-.2+.43*cos(a),.13,.1,.12,0,PI/2-a)}
   p.stroke(0xe08a55,[[0,-.05,.2,.2],[0,.1,.42,.18],[0,.27,.56,.15]],0xe08a55,10)
  },
  head:{at:[0,.34,.6],scale:1.12,draw:p=>{
   skull(p,.23,.18,.24,0xe8935c,0xffdcaa,.5);smile(p,-.05,.27,.08)
   for(const s of sides){p.stroke(0xe8935c,[[s*.1,.1,.05,.06],[s*.14,.27,.09,.042],[s*.16,.36,.1,.06]],0xe8935c,8);p.part('bead',0xff9a6b,s*.15,-.05,.18,.045,.028,.022)}
  },eyes:p=>eyes(p,.16,.4,.12,.085,fire,.15)},
  joints:[solo('foot','still',[0,0,0],p=>{
   hide(p,[[-.85,0,.02,.02],[-.6,.17,0,.15],[-.2,.32,0,.3],[.25,.33,0,.34],[.55,.25,0,.36],[.7,0,.12,.12]],0xd97a4b,glow,.8)
   for(const s of sides)for(let i=0;i<5;i++)p.part('bead',glow,s*(.31-.02*(i-2)**2),.06,.5-i*.25,.05,.05,.075)
  },'ground')]},
 wisp:{y:0,air:true,rate:7,rough:.5,
  torso:p=>{
   upright(p,[[-.42,0,0],[-.36,.2,.19],[-.15,.38,.35],[.1,.4,.37],[.32,.29,.27,-.03],[.52,.15,.14,-.08],[.7,.06,.06,-.16],[.8,0,0,-.22]],fire,glow,.55)
   for(let i=0;i<5;i++){const a=PI*(.35+i*.325);p.stroke(0xe9432f,[[.3*sin(a),-.1,.28*cos(a),.1],[.38*sin(a),.16,.36*cos(a),.075],[.33*sin(a),.42+.05*(i%2),.31*cos(a),.004]],glow,7)}
  },
  head:{at:[0,.06,.2],draw:p=>{smile(p,-.1,.215,.075,.012);for(const s of sides)p.part('bead',0xff5a49,s*.21,-.08,.12,.055,.032,.03)},eyes:p=>eyes(p,.125,.02,.17,.082,0xe9432f,.4)},
  joints:[...pair('arm','arm',[.35,-.06,.08],(p,s)=>p.stroke(fire,[[0,0,0,.075],[s*.14,-.05,.07,.08],[s*.24,.05,.12,.02]],glow,8)),
   solo('ember','spin',[0,-.1,0],p=>{for(let i=0;i<3;i++){const a=i*PI*2/3;p.part('crystal',i%2?glow:fire,.62*cos(a),.12*i,.62*sin(a),.045,.09,.045)}}),
   solo('flick','tail',[0,-.34,-.06],p=>p.stroke(fire,[[0,.05,0,.14],[.03,-.12,-.09,.09],[-.04,-.27,-.06,.05],[.02,-.4,-.14,.003]],glow,8))]},
 quill:{y:.33,rate:7.5,
  torso:p=>{
   hide(p,[[-.6,0,.02,.02],[-.46,.3,-.17,.26],[-.15,.42,-.24,.38],[.2,.4,-.23,.36],[.42,.27,-.16,.22],[.5,0,.02,.02]],0x5a3e48,0xffcf9a)
   for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
    const a=(i+(j%2?.5:0))*.36,z=.24-j*.15,k=1-.1*Math.abs(j-2.4),x=sin(a),y=cos(a)
    p.stroke(i%2===0?coal:0x7a4a44,[[x*.33*k,y*.31*k,z,.055],[x*.45*k,y*.44*k,z-.08,.042],[x*.6*k,y*.58*k,z-.2,.003]],j%2?glow:fire,5)
   }
  },
  head:{at:[0,-.01,.46],scale:1.15,draw:p=>{
   skull(p,.24,.18,.32,0xf0b684,ivory,.28);p.part('bead',ink,0,-.03,.35,.048,.042,.04);ears(p,.17,.15,-.02,.075,.075,0x5a3e48,0xffa27e,.5,true);smile(p,-.085,.29,.06)
  },eyes:p=>eyes(p,.125,.045,.19,.066,fire)},
  joints:legs([[.22,.24],[.22,-.28]],.24,.075,0x5a3e48,0xf0b684,null)},
 scorpion:{y:.36,rate:5,rough:.55,
  torso:p=>{
   hide(p,[[-.62,0,.04,.04],[-.5,.26,-.12,.17],[-.2,.4,-.19,.26],[.15,.45,-.2,.27],[.42,.34,-.15,.2],[.55,0,.02,.02]],0x33293f,0x6a4356,.62)
   for(let i=0;i<5;i++){p.part('shield',i%2?0x453552:0x33293f,0,.09,.34-i*.2,.41-.03*(i-1)**2*.6,.17,.2,PI,1.24);p.part('crystal',fire,0,.29-.012*i,.24-i*.2,.05,.055,.1)}
   for(const s of sides)for(let i=0;i<3;i++)p.stroke(fire,[[s*.3,.16,.26-i*.24,.017],[s*.39,.05,.21-i*.24,.02],[s*.4,-.06,.24-i*.24,.004]],glow,5)
  },
  head:{at:[0,.06,.5],scale:1.05,draw:p=>{
   skull(p,.29,.17,.24,0x43324d,0x6a4356,.6,.7);brows(p,0x211a2b,.13,.16,.19,.11);smile(p,-.075,.25,.09,.011)
   for(let i=-2;i<=2;i++)p.part('crystal',i?0xd44a2c:glow,i*.09,.2+(i?0:.05),-.03,.045,i?.12:.19,.045,-i*.24)
   for(const s of sides)p.stroke(ivory,[[s*.09,-.09,.2,.034],[s*.11,-.17,.28,.026],[s*.05,-.21,.31,.004]],ivory,6)
  },eyes:p=>eyes(p,.135,.045,.2,.072,glow)},
  joints:[...stilts([.22,-.02,-.26],.28,.34,.42,0x453552,fire),
   ...pair('claw','arm',[.3,.02,.4],(p,s)=>{
    p.stroke(0x33293f,[[0,0,0,.08],[s*.24,.02,.1,.075],[s*.27,.1,.32,.09]],0x33293f,8)
    p.part('cheeks',0x43324d,s*.27,.12,.42,.17,.15,.2);p.part('crystal',fire,s*.27,.26,.42,.07,.05,.12)
    for(const j of sides)p.stroke(0x43324d,[[s*.27+j*.08,.12,.5,.085],[s*.27+j*.15,.13,.66,.06],[s*.27+j*.035,.13,.82,.006]],fire,8)
   }),
   solo('sting','tail',[0,.06,-.5],p=>{
    const path=[[0,0,0],[0,.13,-.2],[0,.36,-.32],[0,.62,-.31],[0,.84,-.18],[0,.93,.03]]
    path.forEach(([x,y,z],i)=>{p.part('cheeks',i%2?0x453552:0x33293f,x!,y!,z!,.15-.012*i,.14-.01*i,.15-.012*i);if(i<5)p.part('bead',fire,0,y!+.09,z!-.06,.05,.05,.05)})
    p.stroke(0x2a2136,path.map(([x,y,z],i)=>[x!,y!,z!,.1-.008*i] as [number,number,number,number]),0x2a2136,9)
    p.part('bead',fire,0,.95,.14,.12,.11,.13);p.stroke(fire,[[0,.96,.22,.075],[0,.92,.36,.045],[0,.78,.43,.003]],glow,8)
   })]}
} satisfies Record<string,Plan>
