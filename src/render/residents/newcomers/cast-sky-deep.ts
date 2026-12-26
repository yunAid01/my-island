import {shade,soft,type Newcomer} from './kit.ts'
import {skin} from '../../folk-spec.ts'
const cloud=0xf6f8fc,blue=0x8fc4ea,butter=0xf6d568,rose=0xf2a7b8,navy=0x3d4f86
export const sky:readonly Newcomer[]=[
 {name:'몽실',build:{top:rose,bottom:0xe88fa5,shoe:0xc9687f,style:'dress',legs:'socks',pose:'free',girth:.96,tall:.88,head:[1.06,.95]},
  face:{eyes:'smile',mouth:'cat',blush:'#f6a4b0'},
  wear(k){k.ears();
   // A whole cumulus for a hairdo.
   k.cap(cloud);k.puff(cloud,[[-.66,.12,-.04,.24],[-.62,.44,.02,.28],[-.36,.72,.04,.29],[0,.84,.04,.32],[.36,.74,.04,.29],[.62,.46,.02,.28],[.67,.12,-.04,.24],[-.36,.36,.36,.2],[-.1,.45,.44,.21],[.18,.42,.42,.2],[.4,.32,.32,.18],[0,.5,-.36,.42],[-.46,-.02,-.36,.28],[.46,-.02,-.36,.28]])
   k.puff(0xf4a3b8,[[.5,.66,.24,.09],[.62,.6,.2,.09]],k.hat);k.hat.bead(butter,.56,.63,.3,.045,.045,.04)}},
 {name:'연이',build:{top:0xf7f3e8,bottom:0x4f86c6,shoe:0x39517f,style:'tee',legs:'shorts',pose:'carry',girth:.92,tall:.94},
  face:{eyes:'big',iris:'#3f6ea8',mouth:'grin',blush:'#f5a894',mark:'plaster'},
  wear(k){const c=0x5a4334;k.ears(1.3);k.cap(c);k.fringe(c,[.05,.12,.02,.14,.06]);k.band(0xe2574c,.24,.09)
   // The kite never leaves; it hovers on a short string.
   k.tube(k.hand,0xf2e6cf,[[-.05,-.02,.09],[-.24,.5,.02],[-.42,1.15,-.06]],.012);const y=1.45,z=-.08
   for(const [c1,s] of [[0xe2574c,-1],[butter,1]] as const)k.hand.rings(c1,[[y-.4,.008,.012,-.42,z],[y+.08,.16,.02,-.42+s*.16,z],[y+.36,.008,.012,-.42,z]],8)
   for(let i=0;i<4;i++)k.hand.bead(i%2?butter:blue,-.42+.05*Math.sin(i*1.8),y-.44-i*.1,z-.02*i,.055,.03,.02)}},
 {name:'깃털',build:{top:0x7fb0dc,bottom:0x5d8fc0,shoe:0x486f98,style:'robe',legs:'hidden',pose:'free',girth:.92,tall:1.12,head:[.86,1.06]},
  face:{eyes:'lids',brows:'up',mouth:'smirk',mark:'mole'},
  wear(k){const c=0xd8c08a;k.ears();k.cap(c);k.long(c,1,.46);k.band(navy,.22,.08)
   // Three tall quills in the band, each leaning its own way.
   for(const [x,h,c2] of [[-.44,.62,cloud],[-.56,.46,blue],[-.33,.5,butter]] as const)k.hat.rings(c2,soft([[.2,.025,.02,x,.3],[.36,.09,.03,x*1.04,.28],[.2+h*.75,.1,.03,x*1.2,.2],[.28+h,.01,.01,x*1.42,.12]]),10)}},
 {name:'뭉게',build:{top:0xcfe0f3,bottom:0xb4cbe6,shoe:cloud,style:'robe',legs:'hidden',pose:'free',girth:1.3,head:[1.16,.88],tall:.98},
  face:{eyes:'tired',brows:'worry',mouth:'oh',blush:'#e9b2bd'},
  wear(k){k.ears(1.1);const n=0x6d92c9
   k.band(cloud,.18,.13,1.03);k.hat.rings(n,soft([[.28,.7,.58],[.48,.62,.52,.03],[.7,.42,.36,.14],[.86,.25,.22,.34],[.84,.15,.14,.56],[.66,.1,.1,.72],[.5,.07,.07,.78]].map(([y,w,d,x=0])=>[y!,w!,d!,x!,-.02] as [number,number,number,number,number])),24,.94)
   k.puff(cloud,[[.79,.4,-.02,.13]],k.hat);for(const [x,y] of [[-.34,.42],[.06,.5],[.3,.36]] as const)k.hat.bead(butter,x,y,.52-.2*Math.abs(x)-.12*(y-.36),.05,.05,.03)
   k.body.bead(cloud,.27,.62,.27,.24,.2,.13);k.body.bead(0xe9eef8,.27,.62,.33,.17,.13,.1)}},
 {name:'샛별',build:{top:navy,bottom:0x2f3d6b,shoe:butter,style:'dress',legs:'bare',pose:'spread',girth:.92,tall:.9,head:[1.04,.97]},
  face:{eyes:'jewel',iris:'#d39a2e',brows:'up',mouth:'sweet',blush:'#f7b08c',mark:'star'},
  wear(k){k.ears();const c=0xf3ca4e;k.cap(c);k.fringe(c,[.14,.05,.14])
   // Five points of hair, like a paper star.
   for(let i=0;i<5;i++){const a=-1.26+i*.63,x=Math.sin(a),y=Math.cos(a);k.tube(k.hair,i%2?shade(c,.1):c,[[x*.4,.14+y*.36,-.1],[x*.75,.14+y*.66,-.12],[x*1.1,.14+y*.98,-.13]],.27,.012)}
   k.ring(12,.345,.275,(x,z)=>k.body.bead(butter,x,.31,z,.04,.04,.03))}},
 {name:'종달',build:{top:0x9a6a45,bottom:0x55617f,shoe:0x4a3428,style:'coat',legs:'pants',pose:'akimbo',girth:1.05,head:[1.02,.96]},
  face:{eyes:'squeeze',brows:'cocked',mouth:'grin',blush:'#ef9f88'},
  wear(k){const l=0x8a5836
   // An old flying cap with ear flaps, goggles and a very long scarf.
   k.dome(l,.7,.1,1.04);for(const x of [-1,1]){k.hat.bead(l,x*.68,-.08,.0,.13,.28,.2);k.tube(k.hat,shade(l,-.2),[[x*.62,-.34,.08],[x*.5,-.52,.2]],.022);k.hat.bead(0x3b2f2b,x*.22,.36,.585,.2,.17,.08);k.hat.bead(butter,x*.22,.36,.64,.15,.125,.05)}
   k.hat.rings(0x3b2f2b,[[.3,.74,.605],[.4,.73,.6]],28,.88);k.scarf(cloud,0xdfe7f2,false);k.tube(k.body,cloud,[[.12,.92,-.22],[.3,.9,-.42],[.52,.8,-.6],[.7,.86,-.78]],.09,.06)}}
]
const teal=0x3f9fa6,sea=0x2f6f92,pearl=0xf7eef0
export const deep:readonly Newcomer[]=[
 {name:'보글',build:{top:0x7fd0d8,bottom:teal,shoe:sea,style:'tee',legs:'balloon',pose:'free',girth:.96,tall:.8,head:[1.1,.94]},
  face:{eyes:'wide',brows:'up',mouth:'oh',blush:'#f5a49a'},
  wear(k){k.ears(1.2);const c=0x8fdbe2;k.cap(c,.1)
   // Bubbles for curls, the topmost ones already floating off.
   k.puff(c,[[-.58,.34,.1,.2],[-.36,.52,.24,.21],[-.08,.58,.28,.23],[.22,.55,.26,.2],[.48,.42,.16,.22],[.62,.18,.02,.17],[-.66,.1,.0,.16],[-.3,.74,-.04,.22],[.1,.8,-.02,.24],[.42,.68,-.1,.19]])
   for(const [x,y,r] of [[.16,1.12,.12],[-.1,1.24,.08],[.12,1.38,.055]] as const){k.hat.bead(0xc9f2f5,x,y,0,r,r,r);k.hat.bead(0xffffff,x-r*.35,y+r*.4,r*.75,r*.22,r*.28,r*.16)}}},
 {name:'문문',build:{top:0xd95a55,bottom:0x8f3546,shoe:0x5d2636,style:'dress',legs:'socks',pose:'free',girth:1.02,head:[1.06,.95]},
  face:{eyes:'aside',brows:'up',mouth:'pout',blush:'#f28a80'},
  wear(k){k.ears();const c=0xe06a5e
   // An octopus sits on the head and lets eight arms hang and curl.
   k.hat.rings(c,soft([[.18,.72,.59],[.32,.78,.65],[.56,.68,.57],[.78,.66,.55],[1.02,.46,.39],[1.13,.03,.03]]),30,.95)
   k.ring(8,.71,.585,(x,z,i)=>{const back=z<-.1,low=back?-.55:-.02;k.tube(k.hat,i%2?c:shade(c,-.12),z>.35?[[x,.28,z],[x*1.12,.16,z*1.16],[x*1.3,.2,z*1.2],[x*1.32,.3,z*1.17]]:[[x,.28,z],[x*1.14,.1,z*1.14],[x*1.18,low,z*1.2],[x*1.38,low-.1,z*1.3],[x*1.46,low+.04,z*1.3]],.105,.04)},.39,6.67)
   for(const x of [-1,1]){k.hat.bead(0xfffdf4,x*.24,.72,.52,.1,.11,.06);k.hat.bead(0x22181d,x*.24,.71,.57,.05,.06,.03)}}},
 {name:'진주',build:{top:0xbfb3e0,bottom:0xa597d0,shoe:0x7f70b0,style:'gown',legs:'hidden',pose:'free',girth:.96,tall:1.04,head:[.92,1.03],sleeve:skin},
  face:{eyes:'jewel',iris:'#8a6cc8',brows:'up',mouth:'sweet',lips:'#e0708a',blush:'#f5afbd'},
  wear(k){const c=0x7d70b8;k.ears(.9);k.cap(c);k.waves(c,1.08,.58);k.parted(c)
   // An open shell behind the crown with a pearl in the middle.
   for(let i=0;i<9;i++){const a=-1.2+i*.3;k.hat.rings(i%2?pearl:0xf3c9cf,[[.34,.05,.05,Math.sin(a)*.08,-.12],[.66,.1,.05,Math.sin(a)*.4,-.18],[.72+.34*Math.cos(a),.11,.045,Math.sin(a)*.72,-.24],[.8+.36*Math.cos(a),.02,.02,Math.sin(a)*.8,-.26]],10)}
   k.hat.bead(0xfffaf4,0,.72,.06,.15,.15,.15);k.ring(13,.17,.15,(x,z)=>k.body.bead(pearl,x,.89+z*-.16,z+.04,.035,.035,.035))}},
 {name:'닻별',build:{top:0xf6f3ea,bottom:navy,shoe:0x2c375f,style:'sweater',legs:'pants',pose:'squat',girth:1.3,head:[1,.95],sleeve:skin,arms:1.6},
  face:{eyes:'bars',brows:'thick',hair:'#3f2f2c',mouth:'smirk',mark:'scar'},
  wear(k){k.ears(1.2);const c=0x3f2f2c;k.hair.rings(c,[[-.1,.67,.36,0,-.22],[.2,.7,.5,0,-.08],[.36,.62,.5]],22,.86);k.beard(c,.62,.27)
   k.band(navy,.26,.12,.98);k.hat.rings(0xf8f6ef,soft([[.36,.66,.55,.04],[.44,.8,.67,.06],[.56,.76,.63,.07],[.64,.4,.34,.05],[.66,.02,.02,.05]]),28,.96);k.hat.bead(butter,0,.33,.585,.07,.07,.03)
   for(const y of [.55,.65,.75])k.body.rings(navy,[[y,.335,.255],[y+.035,.335,.255]],18,.86)
   // An anchor on the chest, big enough to steer by.
   k.tube(k.body,0x7b8597,[[0,.82,.29],[0,.5,.31]],.03);k.tube(k.body,0x7b8597,[[-.15,.6,.3],[-.1,.5,.32],[0,.46,.33],[.1,.5,.32],[.15,.6,.3]],.03);k.tube(k.body,0x7b8597,[[-.09,.75,.3],[.09,.75,.3]],.024)}},
 {name:'느릿',build:{top:0x8c9a5a,bottom:0x75844a,shoe:0x55633a,style:'robe',legs:'hidden',pose:'free',girth:1.05,tall:.9,head:[.94,1]},
  face:{eyes:'smile',brows:'white',mouth:'wavy',blush:'#e8ad8c'},
  wear(k){k.ears(1.2);k.beard(0xeeeae0,.8,.24);for(const x of [-1,1])k.puff(0xeeeae0,[[x*.62,.14,-.08,.17],[x*.6,-.06,-.18,.18]])
   // The shell goes everywhere, plates and all.
   const s=0x5f8a5c;k.body.rings(shade(s,-.25),soft([[.2,.12,.08,0,-.3],[.3,.4,.2,0,-.32],[.6,.48,.27,0,-.33],[.9,.36,.2,0,-.3],[1.0,.05,.05,0,-.28]]),24,.95)
   for(const [x,y,r] of [[0,.62,.19],[-.27,.74,.14],[.27,.74,.14],[-.27,.46,.14],[.27,.46,.14],[0,.9,.13],[0,.33,.13]] as const)k.body.bead(y>.6&&x?shade(s,.12):s,x,y,-.565+.35*x*x+.55*(y-.62)**2,r,r*.92,.07)}},
 {name:'집게',build:{top:0xe8794f,bottom:0xf3e3c6,shoe:0xb5482f,style:'tee',legs:'shorts',pose:'spread',girth:1.08,tall:.88,head:[1.16,.84]},
  face:{eyes:'dots',brows:'angry',mouth:'fang',blush:'#ef8f70'},
  wear(k){k.ears(1.1);const c=0xe2603f
   k.dome(c,.62,.14,1.03);k.ring(11,.72,.6,(x,z,i)=>k.hat.bead(shade(c,i%2?.14:-.08),x,.18,z,.11,.07,.07))
   // Stalked eyes and two pincers raised for a fight that never comes.
   for(const x of [-1,1]){k.tube(k.hat,c,[[x*.16,.56,.2],[x*.2,.78,.24]],.035);k.hat.bead(0xfffdf4,x*.2,.84,.25,.09,.09,.09);k.hat.bead(0x22181d,x*.2,.85,.32,.045,.055,.03)
    k.tube(k.hat,c,[[x*.6,.4,0],[x*.84,.52,.02],[x*.9,.72,.04]],.075);k.hat.rings(shade(c,.08),soft([[.7,.08,.07,x*.9,.04],[.86,.2,.12,x*.92,.04],[.98,.12,.09,x*1.04,.04],[1.16,.015,.015,x*.98,.04]]),12);k.hat.rings(c,soft([[.84,.09,.08,x*.8,.04],[.98,.075,.06,x*.76,.04],[1.1,.012,.012,x*.86,.04]]),10)}}}
]
