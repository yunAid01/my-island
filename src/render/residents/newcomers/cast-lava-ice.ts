import {shade,soft,type Newcomer} from './kit.ts'
import {skin} from '../../people/folk-spec.ts'
const char=0x3a3034,ember=0xe8552f,coal=0x2b2428
export const lava:readonly Newcomer[]=[
 {name:'화롱',build:{top:0xf2743a,bottom:0xb8372c,shoe:0x6b2a28,style:'dress',legs:'socks',pose:'free',girth:.92,tall:.84,head:[1.08,.95]},
  face:{eyes:'big',iris:'#a5402a',brows:'up',mouth:'cheer',blush:'#f59b85'},
  wear(k){const c=0x8e2b26;k.cap(c);k.ears();k.fringe(c,[.1,.16,.06,.15,.1])
   // Two bunches that flicker upwards like a candle.
   for(const x of [-1,1]){k.hat.bead(0xffd05a,x*.62,.36,-.08,.1,.07,.1)
    k.hair.rings(c,soft([[.34,.08,.08,x*.64,-.08],[.5,.21,.19,x*.76,-.08],[.72,.18,.16,x*.84,-.06]]),14)
    k.hair.rings(ember,soft([[.7,.17,.15,x*.84,-.06],[.86,.11,.1,x*.8,-.05],[1.04,.012,.012,x*.88,-.04]]),14)}}},
 {name:'깜돌',build:{top:0x6a6468,bottom:0x3d3a40,shoe:coal,style:'tee',legs:'pants',pose:'carry',girth:1.25,head:[1.12,.88],arms:1.25},
  face:{eyes:'bars',brows:'thick',hair:'#2b2428',mouth:'grin',mark:'soot'},
  wear(k){k.ears(1.5);k.hair.rings(coal,[[-.1,.68,.36,0,-.2],[.2,.69,.5,0,-.08],[.3,.6,.5]],22,.86)
   k.dome(0xf0b23a,.74,.2);k.brim(shade(0xf0b23a,-.14),.2,1.2)
   k.hat.bead(char,0,.42,.6,.15,.15,.06);k.hat.bead(0xfff3b8,0,.42,.645,.11,.11,.05)
   k.pole(0x7a5538,-.28,.78,.03);k.hand.rings(0x5b5660,[[-.6,.02,.02,-.05,.07],[-.53,.13,.03,-.05,.07],[-.3,.15,.035,-.05,.07],[-.23,.05,.03,-.05,.07]],14)
   k.hand.bead(0x5a3d2a,-.05,.8,.07,.1,.035,.035)}},
 {name:'동백',build:{top:0xc92f3f,bottom:0x8f1f30,shoe:0x6b1a28,style:'gown',legs:'hidden',pose:'free',girth:.92,tall:1.04,head:[.92,1.02],sleeve:skin},
  face:{eyes:'jewel',iris:'#a8433a',brows:'up',mouth:'sweet',lips:'#e2485a',blush:'#f6a093'},
  wear(k){const c=0x3a1f26;k.ears(.9);k.cap(c);k.waves(c,1.02,.58);k.parted(c)
   // A red camellia that blooms on warm stone, worn over one ear.
   k.flower(k.hat,0xe03a48,.55,.34,.4,.22);k.hat.sweep(0x3f7a4a,[[.5,.2,.42],[.62,.12,.38],[.7,.02,.3]],.05,.01);for(const x of [-1,1]){k.hat.bead(0xf4c64a,x*.7,-.22,.06,.03,.03,.03);k.hat.bead(0xe03a48,x*.7,-.3,.06,.045,.065,.04)}
   k.ring(16,.425,.365,(x,z,i)=>k.body.bead(i%2?0xe8566a:0xf08a8a,x,.07,z,.09,.06,.07));k.body.bead(0xf4c64a,0,.7,.2,.045,.045,.03)}},
 {name:'고추',build:{top:0xd42f2b,bottom:0xf4ece0,shoe:0x3f7a3c,style:'tee',legs:'shorts',pose:'akimbo',girth:.96,tall:.92},
  face:{eyes:'squeeze',brows:'angry',mouth:'tongue',blush:'#ef6b56'},
  wear(k){k.ears(1.25);const r=0xd8302a,g=0x4d8f3f
   // A pepper pulled over the head, stem on top, tip bent aside.
   k.hat.rings(r,soft([[.14,.72,.59],[.3,.74,.61],[.52,.62,.51],[.78,.42,.35,.04],[1.02,.24,.2,.14],[1.2,.1,.09,.3],[1.24,.012,.012,.4]]),28,.94)
   k.ring(9,.72,.59,(x,z,i)=>k.hat.bead(i%2?g:shade(g,.12),x,.17,z,.13,.09,.07))
   k.hair.bead(0xffa79a,-.32,.58,.4,.045,.13,.03)}},
 {name:'성냥',build:{top:0x7d4a5c,bottom:0x5c3646,shoe:0x3a2a30,style:'robe',legs:'hidden',pose:'free',girth:1,tall:.92,head:[1.05,.96]},
  face:{eyes:'smile',brows:'white',mouth:'cat',blush:'#f2a08e'},
  wear(k){const c=0xd9d2cc;k.ears(1.2);k.cap(c);k.hair.bead(c,0,.76,-.1,.3,.25,.28);k.hair.bead(shade(c,-.1),0,.6,-.08,.22,.06,.21)
   // Two long matches keep the bun in place.
   for(const x of [-1,1]){k.tube(k.hat,0xe9c58f,[[x*-.42,.6,-.02],[x*.44,1.02,-.04]],.022);k.hat.bead(0xc8321f,x*.47,1.035,-.04,.055,.07,.055)}
   k.scarf(0xe08a3c,0xc96f2c,false);k.body.rings(0xe08a3c,[[.6,.34,.26],[.74,.33,.25],[.88,.24,.2]],20,.85)}},
 {name:'마그',build:{top:0x54484c,bottom:0x3e3438,shoe:0x2f282b,style:'tee',legs:'pants',pose:'squat',girth:1.36,head:[1.02,.94],sleeve:skin,arms:1.66,tall:1.05},
  face:{eyes:'dots',brows:'worry',mouth:'wavy',mark:'tear'},
  wear(k){k.ears(.9);const rock=0x574a4b
   // Cooled crust over the head; the glow shows between the plates.
   k.dome(0xff8a2e,.76,.2);k.hat.rings(0xff8a2e,[[-.1,.66,.34,0,-.24],[.24,.7,.5,0,-.08]],20,.86)
   for(const [row,[y,n,r]] of ([[.3,9,.7],[.5,7,.56],[.68,4,.3]] as const).entries())k.ring(n,r,r*.83,(x,z,i)=>k.hat.bead((i+row)%2?rock:shade(rock,-.2),x,y+(i%2)*.03,z,.25,.135,.2),row*.4,row*.4+Math.PI*2)
   k.hat.bead(rock,0,.79,0,.2,.08,.18)}}
]
const icy=0x9fd2ea,snow=0xf4f6fb
export const ice:readonly Newcomer[]=[
 {name:'설화',build:{top:0xb9d6f2,bottom:0x9cc0e6,shoe:0x6f97c9,style:'gown',legs:'hidden',pose:'free',girth:.9,tall:1.06,head:[.92,1.02],sleeve:0xe9f3fc},
  face:{eyes:'jewel',iris:'#5b93d6',brows:'up',mouth:'sweet',lips:'#ee9db0',blush:'#f5b3bf'},
  wear(k){const c=0xc3d6ef;k.ears(.9);k.cap(c);k.waves(c,1.1,.6);k.parted(c,-1)
   // A band of frost with a snow crystal at the brow.
   k.ring(11,.655,.55,(x,z,i)=>k.hat.sweep(i%2?snow:icy,[[x,.36,z],[x*1.03,.45+.05*(i%2),z*1.02],[x*1.05,.52+.09*(i%2),z*1.02]],.03,.006),-1.5,1.5)
   for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.sin(a)*.13,y=Math.cos(a)*.13;k.hat.sweep(0x8fc9ee,[[-x,.5-y,.535],[x*.01,.5,.545],[x,.5+y,.535]],.022,.022)}
   k.ring(18,.425,.365,(x,z,i)=>k.body.bead(i%2?snow:0xdcebf9,x,.07,z,.085,.06,.07));k.body.rings(snow,[[.74,.31,.23],[.8,.32,.24],[.88,.22,.19]],22,.86);k.body.bead(0x8fc9ee,0,.8,.24,.05,.06,.03)}},
 {name:'호호',build:{top:0xe8edf6,bottom:0x7b93c9,shoe:0x51659b,style:'coat',legs:'pants',pose:'carry',girth:1.04,tall:.9,head:[1.1,.92]},
  face:{eyes:'wide',brows:'worry',mouth:'none',blush:'#f39a96'},
  wear(k){const c=0x6b4c3a;k.ears(1.1);k.cap(c);k.fringe(c,[.14,.08,.15,.09,.14,.08])
   // So much scarf that only the eyes look out.
   const s=0x4fa7b8;for(let i=0;i<4;i++)k.hat.rings(i%2?shade(s,-.14):s,[[-.66+i*.115,.6+.028*i,.5+.024*i,0,.02],[-.6+i*.115,.635+.028*i,.535+.024*i,0,.03],[-.54+i*.115,.6+.028*i,.5+.024*i,0,.02]],26,.88)
   k.body.rings(s,[[.3,.012,.02,-.2,.3],[.34,.11,.04,-.2,.3],[.84,.11,.06,-.16,.27]],10)
   k.hand.rings(0xf6f1e6,[[-.03,.085,.085,-.02,.2],[.14,.1,.1,-.02,.2],[.15,.08,.08,-.02,.2]],16);k.hand.bead(0x6d4330,-.02,.145,.2,.078,.012,.078)}},
 {name:'꽁이',build:{top:0x86bfe2,bottom:0x86bfe2,shoe:0x3f66b5,style:'coat',legs:'pants',pose:'spread',girth:1.26,tall:.74,head:[1.1,.94],sleeve:0x86bfe2},
  face:{eyes:'wide',mouth:'cheer',blush:'#f6a4a0'},
  wear(k){const c=0x86bfe2
   k.hat.rings(c,soft([[-.62,.46,.32,0,-.28],[-.36,.72,.52,0,-.24],[0,.81,.6,0,-.22],[.34,.77,.59,0,-.18],[.6,.55,.46,0,-.1],[.77,.04,.04,0,-.06]]),30,.92)
   k.ring(20,.72,.6,(x,y,i)=>k.hat.bead(i%2?snow:0xe3ebf6,x,y+.02,.29-.1*Math.abs(x),.12,.12,.12))
   k.hat.bead(snow,0,.87,-.06,.17,.16,.17)
   for(const x of [-1,1]){k.tube(k.hat,snow,[[x*.2,-.6,.34],[x*.24,-.74,.4],[x*.2,-.86,.4]],.02);k.hat.bead(snow,x*.2,-.9,.4,.075,.075,.075)}}},
 {name:'썰매',build:{top:0xd9434e,bottom:0x2f3d6b,shoe:0x20294a,style:'tee',legs:'pants',pose:'akimbo',girth:1,head:[1,.96]},
  face:{eyes:'dots',brows:'cocked',mouth:'fang',mark:'plaster'},
  wear(k){k.ears();k.hair.rings(0x2b2a33,[[-.2,.67,.36,0,-.2],[.2,.7,.5,0,-.08]],22,.86)
   k.dome(0xf4f6fb,.76,.14,1.04);for(const x of [-.17,0,.17])k.hat.rings(x?0xf4f6fb:0xd9434e,[[.42,.02,.02,x,.52],[.46,.085,.06,x,.55],[.66,.085,.06,x*.9,.42],[.78,.08,.06,x*.6,.18],[.82,.07,.3,0,-.06]],10)
   // Goggles pushed up, with ice-blue glass.
   k.hat.rings(0x33406e,[[.2,.735,.61],[.3,.74,.615]],28,.88);for(const x of [-1,1]){k.hat.bead(0x33406e,x*.22,.27,.61,.2,.15,.07);k.hat.bead(0x8fdcf0,x*.22,.27,.655,.15,.105,.05)}
   k.tube(k.body,0xd9a35c,[[-.34,.34,-.3],[.34,.96,-.3]],.05);k.tube(k.body,0xd9a35c,[[-.2,.24,-.3],[.46,.84,-.3]],.05)}},
 {name:'함박',build:{top:0x93a6dc,bottom:0x7488c4,shoe:0x55659b,style:'gown',legs:'hidden',pose:'free',girth:1.05,tall:.94,head:[1.1,.92]},
  face:{eyes:'smile',brows:'white',mouth:'lips',lips:'#d9738a',blush:'#f3a8b2',mark:'glasses'},
  wear(k){k.ears(1.15);const c=0xf0eef2;k.cap(c)
   // Big soft white curls, like the first large flakes.
   k.puff(c,[[-.62,.2,.02,.22],[-.52,.46,.12,.23],[-.26,.62,.18,.23],[.04,.68,.18,.23],[.32,.6,.18,.23],[.55,.42,.1,.23],[.64,.16,0,.22],[-.4,.66,-.2,.26],[0,.78,-.2,.28],[.4,.66,-.2,.26],[-.6,-.1,-.2,.22],[.6,-.1,-.2,.22],[-.3,-.2,-.42,.26],[.3,-.2,-.42,.26],[0,.2,-.5,.32]])
   for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.sin(a)*.11,y=Math.cos(a)*.11;k.tube(k.hat,icy,[[.42-x,.52-y,.39],[.42+x,.52+y,.39]],.02)}
   k.body.rings(snow,[[.56,.35,.27],[.6,.36,.28],[.76,.33,.25],[.89,.22,.19]],22,.86);k.ring(14,.35,.27,(x,z)=>k.body.bead(0xdfe6f4,x,.57,z,.06,.05,.05))}},
 {name:'얼쑤',build:{top:0x7a5a42,bottom:0x4b5f96,shoe:0x3a2c25,style:'coat',legs:'pants',pose:'free',girth:1.08,tall:1.1,head:[.9,1.04]},
  face:{eyes:'smile',brows:'thick',hair:'#5c4335',mouth:'cheer',blush:'#ef9a8b'},
  wear(k){k.ears(1.1);const c=0x5c4335,f=0x8a6a4f
   k.hair.rings(c,[[-.2,.67,.36,0,-.2],[.2,.7,.5,0,-.08]],22,.86)
   // A tall fur drum of a hat, and a moustache frozen into two hooks.
   k.hat.rings(f,soft([[.16,.7,.58],[.24,.77,.64],[.5,.76,.63],[.8,.75,.62],[.9,.6,.5],[.93,.04,.04]]),30,.92);k.ring(17,.75,.62,(x,z,i)=>k.hat.bead(i%2?0xb79a7c:0xcdb497,x,.24,z,.125,.11,.11))
   for(const x of [-1,1]){k.tube(k.hair,c,[[0,-.205,.57],[x*.16,-.235,.56],[x*.32,-.2,.5],[x*.4,-.08,.47],[x*.34,-.02,.5]],.05,.02);k.hat.bead(icy,x*.34,-.02,.5,.035,.035,.035)}
   k.scarf(0xd9434e)}}
]
