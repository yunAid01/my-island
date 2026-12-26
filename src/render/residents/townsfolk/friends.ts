import {shade,soft,type Newcomer} from '../newcomers/kit.ts'
const cream=0xf7ead0,wood=0x8a5a34
// The five neighbours of each friend world, by their saved id.
export const friends:Readonly<Record<string,Newcomer>>={
 'acorn-fox':{name:'도담',build:{top:0x547f73,bottom:0xc7a06a,shoe:0x653e33,style:'coat',legs:'pants',pose:'free',girth:.98,head:[1,.98]},
  face:{eyes:'big',iris:'#7a5a34',brows:'up',mouth:'curl',blush:'#f2a386',mark:'freckles'},
  wear(k){const c=0xb8653a;k.ears(1.1);k.hair.rings(c,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08],[.34,.66,.5,0,-.05]],22,.86);k.bangs(c,[.05,.13,.08,.15,.04]);k.hat.rings(0x6f8f62,soft([[.3,.7,.58,-.03],[.44,.8,.67,-.08],[.58,.7,.58,-.12],[.68,.3,.25,-.12],[.7,.02,.02,-.12]]),26,.95);k.tube(k.hat,0x5a764f,[[-.12,.68,0],[-.12,.76,0]],.03)
   for(const [x,y,z] of [[-.2,.62,-.32],[.02,.72,-.34],[.2,.6,-.3]] as const){k.tube(k.body,cream,[[x-.12,y-.3,z],[x+.12,y+.42,z]],.06);k.body.bead(0xd9604a,x,y+.06,z-.05,.07,.03,.04)}k.tube(k.body,wood,[[-.24,.9,-.16],[-.12,.8,.2],[.24,.5,.2]],.028)}},
 'acorn-bear':{name:'보리',build:{top:cream,bottom:0xc09242,shoe:0x694739,style:'dress',legs:'socks',pose:'free',girth:1.12,head:[1.08,.95]},
  face:{eyes:'smile',mouth:'cat',blush:'#f4a48c'},
  wear(k){const c=0x7d5136;k.ears(1);k.hair.rings(c,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08],[.34,.66,.5,0,-.05]],22,.86);k.bangs(c,[.1,.12,.12,.1]);k.hat.rings(0xfffaf0,soft([[.3,.7,.58],[.5,.64,.53],[.62,.4,.34],[.66,.02,.02]]),24,.9);k.puff(c,[[-.5,-.16,-.3,.2],[.5,-.16,-.3,.2]]);k.band(0xfffaf0,.28,.15,.99);k.puff(0xfffaf0,[[-.34,.62,.06,.25],[.0,.72,.06,.29],[.34,.62,.06,.25],[0,.6,-.26,.3]],k.hat)
   k.body.rings(0xffffff,[[.32,.24,.05,0,.21],[.56,.2,.05,0,.18],[.8,.13,.04,0,.17]],16,.7);k.body.bead(0xd99a52,0,.5,.245,.11,.065,.03);for(const x of [-.05,.0,.05])k.body.bead(0xf0c484,x,.53,.265,.014,.03,.012)}},
 'acorn-raccoon':{name:'마루',build:{top:0x5e91b7,bottom:0x6b6458,shoe:0x49494c,style:'tee',legs:'pants',pose:'akimbo',girth:1.02,head:[1,1]},
  face:{eyes:'dots',brows:'cocked',mouth:'smirk',blush:'#e9a694',mark:'soot'},
  wear(k){const c=0x54524f;k.ears(1.2);k.cap(c);k.fringe(c,[.02,.16,.06,.14,.03]);for(const x of [-1,1]){k.hat.bead(wood,x*.2,.4,.55,.17,.14,.07);k.hat.bead(0xbfe0e6,x*.2,.4,.6,.12,.1,.04)}k.hat.rings(wood,[[.34,.71,.59],[.42,.7,.58]],28,.88)
   k.body.rings(0xb98650,[[.3,.26,.05,0,.18],[.6,.24,.05,0,.18],[.8,.14,.04,0,.17]],16,.7);for(const [x,y,n] of [[-.1,.46,0xe1ce8f],[.03,.52,0xd96a58],[.12,.43,0x7fb89a]] as const)k.body.bead(n,x,y,.24,.04,.04,.02);k.tube(k.body,0x8f98a4,[[.16,.5,.24],[.18,.68,.26]],.02,.03)}},
 'acorn-owl':{name:'루루',build:{top:0x476e91,bottom:0x37567a,shoe:0x534762,style:'robe',legs:'hidden',pose:'read',girth:.96,tall:.98,head:[.94,1.01]},
  face:{eyes:'wide',brows:'up',mouth:'curl',mark:'glasses',blush:'#ecacb0'},
  wear(k){const c=0x6d5a86;k.ears(.95);k.hair.rings(c,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08],[.34,.66,.5,0,-.05]],22,.86);k.bangs(c,[.12,.13,.14,.13,.12]);for(const x of [-1,1])k.hair.rings(c,[[-.4,.08,.1,x*.59,0],[-.28,.15,.17,x*.63,-.02],[0,.12,.17,x*.67,-.03],[.3,.1,.14,x*.58,.12]],14)
   k.hat.rings(0x2f4570,soft([[.3,.72,.6],[.38,.7,.58],[.7,.34,.29],[.96,.03,.03,.08]]),24,.95);for(const [x,y,z] of [[-.26,.52,.42],[.12,.66,.33],[.3,.44,.46]] as const)k.hat.bead(0xf2c97e,x,y,z,.05,.05,.03)
   for(const x of [-1,1])k.body.rings(0xfff8e6,[[.44,.11,.02,x*.11,.36],[.62,.11,.02,x*.11,.33]],8);k.body.rings(0xa3563f,[[.42,.235,.02,0,.375],[.64,.235,.02,0,.345]],8,.6);for(const x of [-1,1])k.tube(k.body,wood,[[x*.24,.86,-.06],[x*.24,.84,.14],[x*.19,.63,.335]],.02)}},
 'acorn-dog':{name:'호두',build:{top:0xe58a5c,bottom:0x4f86a8,shoe:cream,style:'tee',legs:'shorts',pose:'spread',girth:1,tall:.94,head:[1.04,.97]},
  face:{eyes:'squeeze',mouth:'cheer',blush:'#f59c80'},
  wear(k){const c=0xd9a04e;k.ears(1.3);k.cap(c);k.fringe(c,[.04,.1,.02,.12,.05]);for(let i=0;i<5;i++)k.tube(k.hair,i%2?shade(c,.14):c,[[(i-2)*.16,.5,.12],[(i-2)*.24,.74,.02],[(i-2)*.3,.8,-.16]],.13,.015);k.band(0xf6f1e4,.27,.09);k.hat.bead(0xd9604a,0,.32,.6,.06,.04,.02)
   k.body.rings(0xf6f1e4,[[.62,.262,.206],[.7,.264,.206]],18,.86);k.tube(k.body,0xf6f1e4,[[-.18,.92,-.1],[-.16,.9,.16],[0,.72,.24],[.16,.9,.16],[.18,.92,-.1]],.02);k.body.bead(0xd9a94e,0,.7,.255,.045,.045,.03)}},
 'blossom-rabbit':{name:'모모',build:{top:0xf3b6c4,bottom:0xe59aae,shoe:0xc9849a,style:'gown',legs:'hidden',pose:'free',girth:.92,head:[.96,1]},
  face:{eyes:'jewel',iris:'#c9688c',brows:'up',mouth:'sweet',lips:'#e8708c',blush:'#f7a5b2'},
  wear(k){const c=0xe3a3ae;k.ears(.9);k.cap(c);k.long(c,.92,.54);k.parted(c);for(const s of [-1,1]){k.hat.bead(0xfff3e4,.2+s*.18,.64,.16,.19,.12,.08);k.tube(k.hat,0xfff3e4,[[.2+s*.06,.62,.18],[.2+s*.24,.46,.34],[.2+s*.3,.32,.38]],.05,.02)}k.hat.bead(0xf3d39a,.2,.64,.22,.07,.07,.05)
   k.flower(k.hat,0xfff0f2,-.52,.34,.38,.14);k.ring(12,.425,.365,(x,z,i)=>k.body.bead(i%2?0xfff3e4:0x9dbb8a,x,.07,z,.09,.05,.07))}},
 'blossom-cat':{name:'냥콩',build:{top:0x8b7aad,bottom:0x74649a,shoe:0xe9ca94,style:'cloak',legs:'hidden',pose:'free',girth:1,tall:.94,head:[1.06,.95]},
  face:{eyes:'tired',brows:'up',mouth:'cat',blush:'#f2a994'},
  wear(k){const c=0xd99a56;k.ears(1);k.cap(c);k.fringe(c,[.12,.05,.14,.06,.12]);k.puff(c,[[-.36,.62,-.06,.2],[-.5,.5,-.1,.14]]);k.tube(k.hat,0xd96a78,[[-.62,.46,.02],[-.42,.76,.0],[-.2,.66,.06]],.035);k.hat.bead(0xd96a78,.24,.62,.2,.16,.15,.15);for(const y of [-.05,.02,.08])k.hat.sweep(0xf2b0b6,[[.12,.62+y,.32],[.24,.65+y,.36],[.36,.62+y,.32]],.012,.012)
   k.tube(k.hat,0xd96a78,[[.36,.56,.24],[.62,.4,.22],[.72,.1,.16],[.68,-.2,.14]],.016);k.body.rings(0xe9ca94,[[.88,.34,.27],[.95,.35,.28],[1.02,.24,.2]],22,.9)}},
 'blossom-deer':{name:'새봄',build:{top:0x86b58f,bottom:0x6a9c78,shoe:wood,style:'dress',legs:'socks',pose:'free',girth:.9,tall:1.02,head:[.92,1.02]},
  face:{eyes:'jewel',iris:'#5d9a62',brows:'up',mouth:'sweet',lips:'#de7c7c',blush:'#f4aa9c',mark:'freckles'},
  wear(k){const c=0x9a6a45;k.ears(.95);k.cap(c);k.long(c,.8,.52);k.parted(c,-1);for(const x of [-1,1])k.hair.sweep(shade(c,.1),[[x*.52,.4,.18],[x*.7,0,.08],[x*.6,-.42,.06],[x*.72,-.8,.04]],.11,.018);for(const a of [-.75,0,.75])k.flower(k.hat,a?0xfff6ea:0xf6c4a0,Math.sin(a)*.66,.4,Math.cos(a)*.55,.12);for(const a of [-1.15,-.38,.38,1.15]){const x=Math.sin(a)*.66,z=Math.cos(a)*.55;k.hat.sweep(0x6aa85c,[[x,.36,z],[x*1.05,.46,z*1.05],[x*1.08,.55,z*1.02]],.06,.008)}
   k.body.rings(cream,[[.84,.24,.19],[.88,.26,.2],[.92,.16,.15]],18,.86)}},
 'blossom-duck':{name:'몽이',build:{top:0xf6d55c,bottom:0xe9bf3e,shoe:0xe49a4a,style:'coat',legs:'pants',pose:'spread',girth:1.02,tall:.84,head:[1.08,.95]},
  face:{eyes:'big',iris:'#4f7fa0',mouth:'cheer',blush:'#f6a58a'},
  wear(k){const c=0x5a4334,y=0xf6d55c;k.ears(1);k.hair.rings(c,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08],[.34,.66,.5,0,-.05]],22,.86);k.bangs(c,[.1,.14,.08,.13,.1]);k.hat.rings(y,soft([[.24,.92,.8],[.28,.94,.82],[.38,.7,.59],[.6,.56,.47],[.72,.03,.03]]),28,.96);k.band(0x77acc7,.37,.07,.96)
   k.body.rings(y,[[.86,.27,.21],[.92,.3,.23],[.97,.2,.17]],18,.88);for(const [x,h] of [[-.14,.36],[.15,.4]] as const)k.body.bead(shade(y,-.16),x,h,.235,.075,.06,.02)}},
 'blossom-squirrel':{name:'밤비',build:{top:0xda8f8e,bottom:0x9d6244,shoe:0x633d32,style:'sweater',legs:'pants',pose:'free',girth:.94,head:[1,.99],sleeve:0xda8f8e},
  face:{eyes:'big',iris:'#8a5232',brows:'up',mouth:'curl',lips:'#d96a74',blush:'#f5a298'},
  wear(k){const c=0x7a4630;k.ears(1);k.cap(c);k.fringe(c,[.08,.14,.12,.14,.08]);for(const x of [-1,1]){k.puff(c,[[x*.6,.5,-.12,.2]]);k.tube(k.hair,c,[[x*.62,.42,-.16],[x*.86,.14,-.18],[x*.74,-.18,-.12],[x*.86,-.42,-.1]],.13,.02);k.hat.bead(0xf4d3a0,x*.6,.36,-.06,.1,.045,.1)}
   k.tube(k.body,wood,[[-.24,.88,.06],[0,.68,.23],[.24,.48,.14]],.026);k.body.rings(0xc87a42,[[.32,.13,.05,.23,.2],[.5,.14,.055,.23,.2]],10,.6);k.body.rings(0xfff8e6,[[.46,.09,.012,.23,.262],[.6,.09,.012,.23,.25]],8,.6);k.body.bead(0xd9604a,.23,.53,.27,.028,.028,.012)}}
}
