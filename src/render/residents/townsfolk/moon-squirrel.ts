import {shade,soft,type Newcomer} from '../newcomers/kit.ts'
const gold=0xf4cf62,milk=0xfdf6dc
export const moon:readonly Newcomer[]=[
 {name:'루나',build:{top:0x5b6bb0,bottom:0x44528f,shoe:gold,style:'dress',legs:'socks',pose:'carry',girth:.9,head:[.94,1.01]},
  face:{eyes:'jewel',iris:'#5f86d8',brows:'up',mouth:'sweet',lips:'#e07f9c',blush:'#f4b0c0'},
  wear(k){const c=0xcfc6ee;k.ears(.9);k.cap(c);k.long(c,1.05,.56);k.parted(c)
   // Stars she has made friends with: some in the hair, some in a jar.
   for(const [x,y,z,r] of [[-.46,.42,.36,.1],[-.6,.2,.26,.06],[-.3,.56,.34,.055]] as const)for(let i=0;i<5;i++){const a=i*1.257;k.hat.sweep(gold,[[x,y,z],[x+Math.sin(a)*r*.6,y+Math.cos(a)*r*.6,z+.02],[x+Math.sin(a)*r*1.2,y+Math.cos(a)*r*1.2,z]],r*.42,.008)}
   k.body.rings(0xdcecf6,soft([[.4,.03,.03,.27,.2],[.42,.1,.09,.27,.2],[.58,.1,.09,.27,.2],[.63,.06,.05,.27,.2]]),14);k.body.bead(0xb98650,.27,.655,.2,.065,.035,.06);for(const [x,y] of [[.24,.47],[.3,.53],[.27,.6]] as const)k.body.bead(gold,x,y,.295,.028,.028,.015)
   k.ring(12,.345,.275,(x,z,i)=>k.body.bead(i%2?milk:gold,x,.32,z,.03,.03,.02));const [x,y,z]=k.staff(0xb9a6d8,-.4,.95,.022)(1.1);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;k.hand.bead(gold,x+Math.sin(a)*.17,y+Math.cos(a)*.17,z,.05,.05,.028)}k.hand.rings(0xeef2fb,soft([[y-.35,.02,.02,x,z-.23],[y-.2,.09,.08,x,z-.17],[y-.03,.15,.1,x,z-.07],[y+.14,.12,.04,x,z-.02]]),14)}},
 {name:'보름',build:{top:0xf0e2b4,bottom:0xd9c588,shoe:0x9c8650,style:'robe',legs:'hidden',pose:'carry',girth:1.2,tall:.96,head:[1.16,.98]},
  face:{eyes:'smile',brows:'white',mouth:'curl',blush:'#f0b496',mark:'glasses'},
  wear(k){const w=0xf4f0e6;k.ears(1.4);k.beard(w,.66,.34);for(const x of [-1,1])k.puff(w,[[x*.64,.16,-.08,.19],[x*.6,-.06,-.2,.2],[x*.5,.3,-.26,.17]])
   k.puff(w,[[0,.62,.06,.09],[.07,.7,.02,.07]]);k.body.rings(0xc9a85c,[[.5,.3,.255],[.54,.315,.27],[.58,.3,.255]],22,.88)
   // The full moon he remembers, sewn on his robe, and a stick for the knee.
   k.body.bead(gold,.12,.34,.3,.13,.13,.03);for(const [x,y] of [[.08,.37],[.16,.3],[.15,.4]] as const)k.body.bead(0xe0b84e,x,y,.325,.028,.028,.012)
   k.pole(0x8a6a48,-.44,.4,.03);k.tube(k.hand,0x8a6a48,[[-.05,.38,.07],[-.05,.54,.08],[.06,.6,.1],[.14,.5,.12]],.034)}},
 {name:'미리내',build:{top:0xb9d0f0,bottom:0x9db9e2,shoe:0xf3d3dc,style:'gown',legs:'hidden',pose:'free',girth:.98,tall:.92,head:[1.02,.98]},
  face:{eyes:'tired',brows:'up',mouth:'cat',blush:'#f3b3c2'},
  wear(k){const c=0x8fa5dc;k.ears(.95);k.cap(c);k.waves(c,.98,.62,.13);k.fringe(c,[.04,.14,.06,.15,.05])
   // A sleeping mask pushed up on the brow, and a river of stars in the hair.
   k.hat.rings(0xf3d3dc,[[.36,.67,.555],[.42,.68,.56]],28,.9);for(const x of [-1,1]){k.hat.bead(0xf3d3dc,x*.19,.4,.545,.19,.12,.07);k.hat.sweep(0x7a6a92,[[x*.28,.42,.612],[x*.19,.37,.625],[x*.1,.42,.62]],.014,.014)}
   for(let i=0;i<16;i++){const x=i%2?1:-1;k.hat.bead(i%3?milk:gold,x*(.7+.04*Math.sin(i*2)),.16-.055*i,.1-.01*i,.02,.026,.026)}
   k.body.rings(0xf6eef6,[[.84,.25,.2],[.89,.28,.22],[.94,.17,.15]],20,.88);k.body.bead(0xf3d3dc,-.06,.87,.22,.07,.045,.03);k.body.bead(0xf3d3dc,.06,.87,.22,.07,.045,.03)}},
 {name:'삭이',build:{top:0x3b3f58,bottom:0x2a2d42,shoe:0x20222f,style:'coat',legs:'pants',pose:'carry',girth:1.14,tall:1.1,head:[.92,1.02],arms:1.25},
  face:{eyes:'bars',brows:'angry',mouth:'flat',blush:'#dda69c',mark:'scar'},
  wear(k){const c=0x2b2b3a;k.ears(1);k.cap(c);k.fringe(c,[.04,.16,.08,.18,.03]);for(let i=0;i<5;i++)k.tube(k.hair,i%2?shade(c,.2):c,[[(i-2)*.16,.5,.2],[(i-2)*.22,.7,-.04],[(i-2)*.26,.62,-.42]],.13,.02)
   // The dark of the moon on one shoulder and a lamp for everyone else.
   k.body.rings(0x565c80,[[.14,.42,.13,0,-.24],[.5,.38,.14,0,-.22],[.9,.3,.12,0,-.13],[.96,.24,.12,0,-.08]],22,.8);k.body.rings(0x565c80,[[.84,.31,.24],[.91,.33,.25],[.98,.2,.18]],22,.88);k.tube(k.body,0xd5d9e6,[[-.28,.98,.14],[-.36,.86,.2],[-.3,.74,.23]],.035,.008)
   const [x,y,z]=k.staff(0x6b6f88,-.55,1.05,.028)(1.05),u=x-.2;k.tube(k.hand,0x6b6f88,[[x,y,z],[x-.1,y+.12,z],[u,y+.02,z]],.024);k.hand.rings(0x4a4e68,[[y-.08,.02,.02,u,z],[y-.06,.1,.1,u,z],[y-.02,.03,.03,u,z]],10);k.hand.bead(0xffe9a0,u,y-.17,z,.09,.1,.09);k.hand.rings(0x4a4e68,[[y-.3,.07,.07,u,z],[y-.26,.09,.09,u,z]],10)}}
]
const nut=0x9a5e34,moss=0x7f9a52,cream=0xf5e8c9,red=0xc8543a
export const squirrel:readonly Newcomer[]=[
 {name:'다람',build:{top:cream,bottom:0x8a5a34,shoe:0x5d3c26,style:'tee',legs:'pants',pose:'akimbo',girth:1.02,head:[1.06,.95]},
  face:{eyes:'big',iris:'#a5622c',brows:'cocked',mouth:'grin',blush:'#f2a27c'},
  wear(k){const c=0xb8592f;k.ears(1.2);k.cap(c);k.fringe(c,[.03,.12,.04,.13,.02]);for(let i=0;i<6;i++){const a=-1.1+i*.44;k.tube(k.hair,i%2?shade(c,.14):c,[[Math.sin(a)*.3,.46,.02],[Math.sin(a)*.62,.44+Math.cos(a)*.3,-.06],[Math.sin(a)*.86,.42+Math.cos(a)*.5,-.12]],.16,.015)}
   // A shopkeeper's apron and a sack that is never quite empty.
   k.body.rings(moss,[[.3,.24,.05,0,.18],[.5,.23,.05,0,.19],[.78,.15,.04,0,.18],[.82,.12,.03,0,.17]],16,.7);k.body.bead(cream,0,.46,.245,.1,.075,.02);k.body.bead(nut,0,.46,.265,.045,.05,.02);k.body.bead(0x6b4229,0,.5,.268,.05,.025,.02)
   k.body.rings(0xc9a36a,soft([[.26,.16,.12,0,-.36],[.36,.31,.24,0,-.38],[.7,.32,.25,0,-.4],[.92,.2,.16,0,-.37],[1,.24,.19,0,-.37]]),20,.9);for(const [x,z] of [[-.1,-.36],[.1,-.34],[0,-.46]] as const)k.body.bead(nut,x,1.03,z,.085,.1,.085);k.tube(k.body,0x6b4229,[[-.24,.9,-.18],[-.18,.84,.17],[.2,.54,.2]],.03)}},
 {name:'토리',build:{top:0x6f9fc4,bottom:0xd9a860,shoe:0xb5482f,style:'sweater',legs:'shorts',pose:'spread',girth:.96,tall:.9,head:[1.04,.97]},
  face:{eyes:'dots',brows:'up',mouth:'tongue',blush:'#f4a083',mark:'plaster'},
  wear(k){const c=0x7a4a2c;k.ears(1.4);k.cap(c);k.bangs(c,[.16,.02,.12,.05,.15,.01])
   // Hat on crooked, a leaf still stuck in it, one lock standing up.
   const h=0xe0a03c;k.hat.rings(h,soft([[.24,.72,.61,.03,-.02],[.38,.71,.6,.05,-.03],[.58,.58,.5,.12,-.04],[.78,.3,.27,.21,-.06],[.86,.02,.02,.25,-.06]]),26,.95);k.hat.rings(shade(h,-.16),[[.22,.7,.59,.02,-.02],[.26,.76,.645,.02,-.02],[.34,.755,.64,.03,-.02],[.38,.7,.59,.04,-.03]],28,.92);k.puff(cream,[[.26,.92,-.06,.13]],k.hat)
   k.tube(k.hair,c,[[-.3,.56,.16],[-.46,.82,.1],[-.32,.98,.08]],.06,.012);k.hat.sweep(red,[[-.3,.5,.46],[-.38,.62,.48],[-.5,.72,.44]],.085,.008);k.scarf(red,0xe4b05a)}},
 {name:'밤비',build:{top:0xd98a9a,bottom:0xb8626f,shoe:0x7a3f3a,style:'dress',legs:'socks',pose:'free',girth:.9,head:[.95,1.01]},
  face:{eyes:'jewel',iris:'#8f5a34',brows:'up',mouth:'sweet',lips:'#e0647a',blush:'#f5a296',mark:'freckles'},
  wear(k){const c=0xa9683c;k.ears(.95);k.cap(c);k.parted(c,-1)
   // Two braids long enough to carry any rumour, tied with big ribbons.
   for(const x of [-1,1]){for(let i=0;i<7;i++)k.hair.bead(i%2?shade(c,.13):c,x*(.64+.04*Math.sin(i)),.02-i*.15,.06+.012*i,.125-.006*i,.105,.12);k.tube(k.hair,c,[[x*.65,-1,.13],[x*.68,-1.12,.14],[x*.64,-1.22,.13]],.09,.015);for(const s of [-1,1])k.hat.bead(0xf6d3a0,x*.65+s*.1,-.96,.16,.1,.075,.05);k.hat.bead(red,x*.65,-.96,.2,.045,.045,.035)}
   for(const s of [-1,1])k.hat.bead(red,.3+s*.15,.63,.2,.16,.11,.07);k.hat.bead(0xf6d3a0,.3,.63,.24,.06,.06,.05)
   k.body.rings(cream,[[.84,.24,.19],[.88,.27,.21],[.93,.16,.15]],20,.86);k.ring(14,.345,.275,(x,z)=>k.body.bead(cream,x,.31,z,.07,.045,.05))}},
 {name:'호두',build:{top:0x5f7f4e,bottom:0x4c683f,shoe:0x5d3c26,style:'robe',legs:'hidden',pose:'carry',girth:1.1,tall:.98,head:[1,1]},
  face:{eyes:'smile',brows:'white',mouth:'flat',blush:'#e8a888'},
  wear(k){const w=0xeee4d0,c=0xa87444;k.ears(1.4);for(const x of [-1,1]){k.puff(w,[[x*.63,.12,-.08,.16],[x*.58,-.08,-.2,.18]]);k.tube(k.hair,w,[[x*.03,-.2,.55],[x*.24,-.24,.55],[x*.44,-.42,.46],[x*.5,-.7,.4]],.075,.012)}k.hair.rings(w,[[-.78,.012,.012,0,.33],[-.66,.06,.05,0,.37],[-.48,.1,.08,0,.42],[-.4,.05,.04,0,.44]],12)
   // Half a walnut shell for the chief's cap, wrinkles and all.
   k.hat.rings(c,soft([[.2,.72,.6],[.3,.76,.63],[.52,.66,.55],[.7,.38,.32],[.76,.02,.02]]),28,.95);for(let i=0;i<9;i++){const a=i*.7;k.tube(k.hat,shade(c,i%2?.16:-.14),[[Math.sin(a)*.75,.28,Math.cos(a)*.63],[Math.sin(a+.24)*.7,.46,Math.cos(a+.24)*.585],[Math.sin(a-.05)*.5,.63,Math.cos(a-.05)*.42],[Math.sin(a+.2)*.2,.74,Math.cos(a+.2)*.17]],.045,.03)}k.tube(k.hat,shade(c,-.25),[[0,.24,.66],[0,.52,.58],[0,.76,.08],[0,.52,-.56]],.04)
   k.body.rings(0xd9b46a,[[.48,.29,.245],[.53,.305,.26],[.58,.285,.24]],22,.88);const [x,y,z]=k.staff(0x7a5236,-.55,.9,.034)(1);k.hand.bead(c,x,y,z,.13,.15,.13);k.tube(k.hand,shade(c,-.25),[[x,y-.13,z+.13],[x,y,z+.14],[x,y+.14,z+.04]],.018)}}
]
