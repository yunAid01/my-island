import {shade,soft,type Newcomer} from '../newcomers/kit.ts'
import {skin} from '../../people/folk-spec.ts'
const cloud=0xf6f8fc,butter=0xf6d568,navy=0x34457c,straw=0xe9c77c
// The four who have always lived in the sky and under the sea. Names, houses
// and voices are the old ones; these are the people they belong to.
export const sky:readonly Newcomer[]=[
 {name:'하늘',build:{top:butter,bottom:0x4f86c6,shoe:0x39517f,style:'tee',legs:'pants',pose:'carry',girth:1,head:[1.05,.96],arms:1.1},
  face:{eyes:'dots',brows:'up',mouth:'cheer',blush:'#f5a894',mark:'freckles'},
  wear(k){const c=0x5f9fd4;k.ears(1.2);k.hair.rings(c,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08]],22,.86);k.bangs(c,[.1,.04,.12,.05,.1])
   // A straw hat with a seedling cloud already sprouting on it.
   k.hat.rings(straw,soft([[.28,.98,.84],[.33,1,.86],[.42,.62,.52],[.64,.5,.42],[.74,.03,.03]]),30,.96);k.band(0x4f86c6,.41,.07,.87);k.puff(cloud,[[.3,.72,.18,.13],[.46,.66,.12,.15],[.4,.83,.08,.13]],k.hat);k.tube(k.hat,0x6aa85c,[[.4,.9,.08],[.42,1.04,.06]],.02);for(const x of [-1,1])k.hat.bead(0x7cbc66,.42+x*.07,1.06,.06,.075,.03,.045)
   for(const x of [-1,1])k.tube(k.body,0x4f86c6,[[x*.16,.88,-.12],[x*.18,.86,.14],[x*.16,.6,.22],[x*.15,.5,.23]],.032);k.body.bead(cloud,0,.6,.215,.1,.06,.03)
   k.pole(0x9a7048,-.42,.86,.028);k.hand.rings(0x7b8597,[[-.52,.03,.12,-.05,.13],[-.48,.1,.13,-.05,.12],[-.42,.05,.03,-.05,.08]],10)}},
 {name:'바람',build:{top:0xa9d3ee,bottom:0x6f8fb8,shoe:0x4c668f,style:'coat',legs:'pants',pose:'free',girth:.96,tall:.92,head:[1,1]},
  face:{eyes:'wide',brows:'worry',mouth:'wavy',blush:'#f2aca6',mark:'tear'},
  wear(k){const c=0xe8eef6;k.ears(1.1);k.cap(c);k.fringe(c,[.02,.1,.14,.06])
   // Hair the wind never lets settle, and a rope round the waist just in case.
   for(let i=0;i<6;i++){const y=.3+.09*(i%3),z=.12-.1*i;k.tube(k.hair,i%2?shade(c,-.1):c,[[.2,y+.2,z],[-.4,y+.2,z],[-.8,y+.06,z-.06],[-1,y+.14,z-.1]],.12,.015)}
   k.scarf(0xf2a65a);for(const y of [.5,.56])k.body.rings(0xc99b62,[[y,.27,.215],[y+.03,.285,.23],[y+.055,.27,.215]],18,.86);k.tube(k.body,0xc99b62,[[-.2,.52,.2],[-.3,.36,.24],[-.22,.24,.26],[-.14,.36,.27],[-.2,.5,.23]],.028)}},
 {name:'노을',build:{top:0xf08a6c,bottom:0xd9625e,shoe:0x9c4152,style:'dress',legs:'socks',pose:'akimbo',girth:.94,head:[.96,1.01]},
  face:{eyes:'jewel',iris:'#c8663c',brows:'up',mouth:'cheer',blush:'#f79a86'},
  wear(k){const a=0xf2a25c,b=0xe2708a;k.ears(.9);k.cap(a);k.parted(a)
   // Hair the colours of six o'clock: orange at the top, pink at the ends.
   for(const x of [-1,1]){k.puff(a,[[x*.52,.6,-.06,.24]]);for(let i=0;i<4;i++)k.tube(k.hair,[a,0xee8f6c,b,0xc9628f][i]!,[[x*(.56+.03*i),.5-.02*i,-.1],[x*(.8+.05*(i%2)),.2,-.12],[x*(.68+.06*i),-.1-.08*i,-.08],[x*(.8+.03*i),-.35-.1*i,-.04]],.1,.02);k.hat.bead(butter,x*.55,.43,.06,.11,.05,.1)}
   // A basket of clouds for sale rides on her back.
   k.body.rings(0xb98650,soft([[.34,.22,.13,0,-.36],[.5,.28,.17,0,-.37],[.82,.32,.2,0,-.38],[.86,.3,.18,0,-.38]]),20,.8);k.puff(cloud,[[-.18,.92,-.4,.15],[.02,1,-.42,.17],[.2,.92,-.38,.14]],k.body);for(const x of [-1,1])k.tube(k.body,0x9a6a45,[[x*.2,.9,-.2],[x*.24,.87,.12],[x*.24,.58,.2]],.03)}},
 {name:'새벽',build:{top:navy,bottom:0x27345f,shoe:0x1f2a4d,style:'robe',legs:'hidden',pose:'carry',girth:1.02,tall:1.12,head:[.88,1.05]},
  face:{eyes:'lids',brows:'angry',mouth:'flat',blush:'#e8b0a8'},
  wear(k){const c=0xb7c4e0,g=0xf0cf78;k.ears(.95);k.cap(c);k.long(c,1.1,.5);k.fringe(c,[.02,.14,.2,.1,.04])
   // The first light of day, worn as a circlet and carried on a staff.
   k.band(g,.3,.045,.99);k.hat.rings(g,[[.33,.012,.02,0,.55],[.44,.055,.03,0,.55],[.56,.012,.02,0,.52]],8)
   k.body.rings(0xe7ecf8,[[.86,.3,.23],[.92,.31,.24],[.98,.2,.17]],22,.86);k.body.bead(g,0,.88,.24,.05,.05,.03);k.body.rings(shade(navy,.2),[[.06,.4,.12,0,-.3],[.5,.38,.12,0,-.26],[.92,.27,.1,0,-.17]],20,.8)
   const [x,y,z]=k.staff(0x8f97ad,-.55,1.05)(1.22);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.hand.bead(g,x+Math.sin(a)*.17,y+Math.cos(a)*.17,z,.048,.048,.035)}k.hand.bead(0xfff4c8,x,y,z,.09,.09,.05)}}
]
const coral=0xf58a86,foam=0xd9f0ea
export const deep:readonly Newcomer[]=[
 {name:'물결',build:{top:0x3f8fb0,bottom:0xf0e6d0,shoe:0x6b4a34,style:'coat',legs:'pants',pose:'free',girth:1,tall:1.02,head:[.96,1.01]},
  face:{eyes:'lids',brows:'up',mouth:'curl',blush:'#eea893',mark:'mole'},
  wear(k){const c=0x2f7f94;k.ears(1);k.cap(c);k.parted(c,-1)
   // Hair tied low in the shape of a slow wave, a bandana and a spyglass.
   for(let i=0;i<4;i++)k.tube(k.hair,i%2?shade(c,.16):c,[[(i-1.5)*.14,.1,-.44],[(i-1.5)*.2+.1,-.3,-.58],[(i-1.5)*.16-.06,-.66,-.46],[(i-1.5)*.14+.12,-1,-.56]],.14,.02)
   k.band(0xf2c25a,.3,.09,1);k.hat.bead(0xf2c25a,.68,.32,-.12,.09,.09,.08);k.tube(k.hat,0xf2c25a,[[.7,.3,-.14],[.84,.16,-.2],[.8,0,-.18]],.05,.015)
   k.tube(k.body,0x7a5236,[[-.25,.86,.1],[0,.66,.24],[.26,.48,.12]],.026);k.tube(k.body,0xd9a94e,[[.16,.42,.25],[.34,.5,.27]],.055);k.tube(k.body,0x8a5a34,[[.3,.48,.265],[.44,.54,.28]],.07)}},
 {name:'산호',build:{top:coral,bottom:0xe86c7c,shoe:0xc44f66,style:'drape',legs:'hidden',pose:'spread',girth:.92,tall:1.03,head:[.92,1.02],sleeve:skin},
  face:{eyes:'jewel',iris:'#d2587c',brows:'up',mouth:'sweet',lips:'#e8607a',blush:'#f79aa0'},
  wear(k){const c=0xf07f8c;k.ears(.9);k.cap(c);k.waves(c,.86,.56,.12);k.parted(c)
   // Two little branches of coral grow out of the curls, tipped with pearls.
   for(const x of [-1,1]){const r=0xf6a98c;k.tube(k.hat,r,[[x*.36,.46,.06],[x*.46,.72,.04],[x*.42,.98,.02]],.06,.03);k.tube(k.hat,r,[[x*.45,.68,.04],[x*.62,.8,.03],[x*.68,.95,.02]],.042,.022);k.tube(k.hat,r,[[x*.45,.8,.04],[x*.3,.9,.05]],.034,.02);for(const [u,y] of [[.42,1],[.68,.97],[.29,.92]] as const)k.hat.bead(0xfffaf4,x*u,y,.03,.042,.042,.042)}
   k.ring(16,.45,.38,(x,z,i)=>k.body.bead(i%2?0xfbd0c4:0xfff1e6,x,.12,z,.1,.07,.08));k.ring(14,.33,.27,(x,z,i)=>k.body.bead(i%2?0xfbd0c4:0xfff1e6,x,.36,z,.08,.05,.06))}},
 {name:'소라',build:{top:0xb7a7d6,bottom:0x9484bd,shoe:0x6d5f98,style:'robe',legs:'hidden',pose:'free',girth:.92,tall:.94,head:[.96,1]},
  face:{eyes:'tired',brows:'up',mouth:'flat',blush:'#eeb1bc'},
  wear(k){const c=0xeae2f2;k.ears(.95);k.cap(c);k.fringe(c,[.1,.16,.18,.2,.24]);for(const x of [-1,1])k.hair.rings(c,[[-.42,.05,.08,x*.6,0],[-.3,.14,.16,x*.63,-.02],[0,.13,.18,x*.67,-.03],[.3,.1,.14,x*.58,.12]],14)
   // A conch worn like a hat; she says it does the talking.
   for(let i=0;i<30;i++){const u=i/29,a=u*13,r=.4*(1-u)**1.1,w=.235*(1-u)+.03;k.hat.bead(i%3?0xf0cdb0:0xe0a48e,Math.sin(a)*r,.47+u*.74,Math.cos(a)*r*.84-.04,w,w*.7,w*.9)}
   k.body.rings(0xf3ecfa,[[.84,.27,.21],[.9,.29,.22],[.95,.17,.15]],20,.86);k.tube(k.body,0xe9dcc0,[[-.14,.88,.18],[0,.72,.25],[.14,.88,.18]],.014);k.body.bead(0xf0cdb0,0,.69,.25,.065,.08,.05)}},
 {name:'해초',build:{top:foam,bottom:0x5f8a5c,shoe:0x3f5f44,style:'tee',legs:'balloon',pose:'free',girth:1.12,tall:.96,head:[1.08,.94]},
  face:{eyes:'tired',brows:'worry',mouth:'oh',blush:'#eaae98'},
  wear(k){const c=0x4d8a62;k.ears(1.1);k.cap(c)
   // Hair like a field of kelp, long because he never got up to cut it.
   for(let i=0;i<13;i++){const a=.95+i*.365,x=Math.sin(a),z=Math.cos(a),l=.62+.22*(i%3);k.tube(k.hair,i%2?shade(c,.16):c,[[x*.3,.56,z*.22-.02],[x*.68,.28,z*.56-.02],[x*.78,-.1,z*.62-.03],[x*(.7+.07*(i%2)),-l*.6,z*.6-.03],[x*.84,-l,z*.64-.03]],.12,.03)}
   k.fringe(c,[.02,.13,.05,.16,.06]);for(const x of [-1,1])k.tube(k.body,0x5f8a5c,[[x*.17,.88,-.13],[x*.19,.86,.14],[x*.17,.58,.24]],.035);k.body.rings(0x5f8a5c,[[.44,.265,.21],[.56,.275,.22],[.62,.255,.205]],18,.86);k.body.bead(0x7fb27c,0,.6,.225,.11,.07,.03);k.hat.bead(0xf3a7a0,.36,.5,.36,.07,.07,.05)}}
]
