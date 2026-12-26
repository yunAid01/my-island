import {shade,soft,type Newcomer} from './kit.ts'
import {skin} from '../../folk-spec.ts'
const night=0x34406f,lilac=0xb3a5e0,silver=0xd5d9e6,gold=0xf4cf62
export const moon:readonly Newcomer[]=[
 {name:'초승',build:{top:lilac,bottom:0x8f80c4,shoe:0x5f5494,style:'toga',legs:'bare',pose:'free',girth:.94,head:[.92,1.03],sleeve:skin},
  face:{eyes:'lids',brows:'up',mouth:'curl',blush:'#e9a9bd',mark:'mole'},
  wear(k){const c=0x4b4585;k.ears();k.cap(c);k.fringe(c,[.04,.1,.16,.2]);for(const x of [-1,1])k.hair.rings(c,[[-.44,.02,.04,x*.6,.02],[-.34,.1,.13,x*.64,0],[0,.11,.16,x*.67,0],[.3,.1,.14,x*.58,.14]],12)
   // The new moon leans on the hair, horns up.
   for(let i=0;i<34;i++){const u=i/33,a=1.85+u*3.3,w=.14*Math.sin(u*Math.PI)**.8+.01;k.hat.bead(gold,.34+Math.sin(a)*.36,.86+Math.cos(a)*.36,-.02,w,w,w*.7)}
   k.tube(k.hat,silver,[[.36,.62,-.02],[.36,.72,-.02]],.012);k.hat.bead(0xfff3c4,.36,.86,-.02,.06,.06,.04)}},
 {name:'쿵이',build:{top:silver,bottom:0xa9afc6,shoe:night,style:'sweater',legs:'pants',pose:'akimbo',girth:1.12,tall:.86,head:[1.12,.9]},
  face:{eyes:'dots',brows:'cocked',mouth:'grit',blush:'#eeaaa0',mark:'plaster'},
  wear(k){const c=0xe3e4ea
   // A little moon for a helmet; every dent has a story.
   k.hat.rings(c,soft([[-.6,.46,.32,0,-.28],[-.36,.75,.53,0,-.24],[0,.84,.62,0,-.21],[.36,.8,.63,0,-.15],[.62,.56,.48,0,-.06],[.76,.04,.04,0,-.03]]),32,.95)
   for(const [x,y,z,r] of [[-.44,.5,.24,.13],[.3,.6,.2,.16],[.0,.72,.1,.09],[.62,.3,.12,.12],[-.68,.14,.06,.11],[-.1,.52,.44,.08]] as const){k.hat.bead(0xb9bccb,x,y,z,r,r,r*.7)}
   k.hat.rings(night,[[.17,.7,.6,0,-.02],[.24,.76,.65,0,-.03],[.28,.7,.6,0,-.03]],30,.92)
   for(const x of [-1,1]){k.tube(k.hat,night,[[x*.3,.68,-.05],[x*.4,.94,-.05]],.02);k.hat.bead(0xf08a78,x*.41,.98,-.05,.065,.065,.065)}}},
 {name:'은하',build:{top:night,bottom:0x283158,shoe:0x20274a,style:'gown',legs:'hidden',pose:'free',girth:.98,tall:1.1,head:[.94,1.03],sleeve:skin},
  face:{eyes:'jewel',iris:'#7f6fe0',brows:'up',mouth:'sweet',lips:'#d57aa8',blush:'#eeb0c8'},
  wear(k){const c=0x3a3f7a;k.ears(.9);k.cap(c);k.waves(c,1.2,.62);k.parted(c,-1)
   // The whole Milky Way runs down the hair and round the hem.
   for(let i=0;i<26;i++){const y=.3+.3*((i*7)%26)/26,q=Math.sqrt(1-((y-.12)/.56)**2),a=-1.5+i*.12,w=.02+.014*(i%3);k.hat.bead(i%4?0xfdf6dc:gold,Math.sin(a)*.7*q,y+.02,Math.cos(a)*.585*q,w,w,.016)}
   for(let i=0;i<14;i++){const x=i%2?1:-1,w=.018+.012*(i%3);k.hat.bead(i%3?0xfdf6dc:gold,x*(.7+.03*Math.sin(i)),.1-i*.06,.1-.012*i,.016,w,w)}
   k.ring(18,.425,.365,(x,z,i)=>k.body.bead(i%3?0xfdf6dc:gold,x,.1+.07*Math.sin(i*1.9),z,.024,.024,.02))}},
 {name:'방아',build:{top:0xf4f0f4,bottom:0x7d86b4,shoe:0x59618c,style:'tee',legs:'pants',pose:'carry',girth:1.24,head:[1.06,.93],sleeve:skin,arms:1.5},
  face:{eyes:'dots',brows:'thick',hair:'#4a4668',mouth:'grin',blush:'#f0a8ae'},
  wear(k){k.ears(1);const w=0xf3eff4
   k.hair.rings(0x4a4668,[[-.1,.67,.36,0,-.22],[.2,.7,.5,0,-.08]],22,.86);k.dome(w,.66,.2,1.02);k.band(0xe58fa0,.18,.1)
   // Cloth rabbit ears, one of them bent, and the rice-cake mallet.
   k.hat.rings(w,soft([[.54,.07,.05,-.24,-.04],[.74,.13,.07,-.28,-.05],[1.06,.12,.06,-.32,-.08],[1.22,.02,.02,-.33,-.1]]),12);k.hat.bead(0xf2b6c4,-.295,.9,.0,.06,.2,.03)
   k.tube(k.hat,w,[[.24,.56,-.04],[.3,.82,-.05],[.42,.96,-.03],[.58,.9,.02],[.66,.7,.05]],.115,.085);k.hat.bead(0xf2b6c4,.62,.78,.12,.05,.1,.03)
   k.pole(0xb98a5c,-.42,.86,.032);for(const x of [-1,1])k.hand.rings(x<0?0xcf9f6c:0xc08f5d,[[.78,.02,.02,-.05+x*.14,.07],[.8,.15,.14,-.05+x*.13,.07],[1.02,.15,.14,-.05+x*.13,.07],[1.04,.02,.02,-.05+x*.14,.07]],12,.8)}},
 {name:'꾸벅',build:{top:0x8c96c9,bottom:0x7680b8,shoe:silver,style:'cloak',legs:'hidden',pose:'free',girth:1,tall:.94,head:[1.08,.94]},
  face:{eyes:'tired',brows:'worry',mouth:'oh',blush:'#e7a7b5',mark:'tear'},
  wear(k){const c=0x5c5578;k.ears(1.1);k.cap(c);k.fringe(c,[.02,.16,.08,.2,.05,.12]);k.puff(c,[[-.5,.56,.02,.12],[.1,.7,.05,.13],[.52,.5,-.02,.13],[-.16,.7,-.1,.14]])
   // Out of bed only as far as the blanket reaches.
   for(const [a,y,w,d] of [[-.7,.42,.49,.39],[.5,.28,.53,.43],[0,.6,.45,.35],[-1.5,.62,.44,.34],[1.3,.52,.47,.37],[-.2,.24,.54,.44]] as const)k.body.bead(gold,Math.sin(a)*w,y,Math.cos(a)*d,.05,.05,.035)
   k.body.rings(0xf4f0f8,[[.86,.36,.28],[.92,.37,.29],[1.0,.29,.24]],22,.9);k.hat.rings(0xf4f0f8,soft([[-.26,.3,.05,0,-.55],[-.18,.74,.16,0,-.55],[.2,.8,.2,0,-.54],[.6,.76,.16,0,-.52],[.68,.3,.05,0,-.52]]),24,.72)}},
 {name:'별똥',build:{top:0xf6c14f,bottom:night,shoe:0xf08a78,style:'tee',legs:'shorts',pose:'spread',girth:.92,tall:.88,head:[1.02,.97]},
  face:{eyes:'squeeze',mouth:'cheer',blush:'#f6a58a',mark:'star'},
  wear(k){k.ears(1.2);const c=0xf5c84f;k.cap(c);k.fringe(c,[.02,.12,.05,.13,.04])
   // Hair swept back into the tail of a comet.
   for(let i=0;i<7;i++){const x=(i-3)*.17,l=.62+.2*(i%2);k.tube(k.hair,i%2?shade(c,.18):c,[[x*.9,.5,.2-.3*x*x],[x*1.05,.66,-.12],[x*1.1,.68,-.46],[x*.9,.6+.07*(i%3),-.5-l]],.15,.015)}
   k.puff(0xfff3c4,[[-.2,.76,-.95,.045],[.24,.82,-1.05,.055],[.02,.6,-1.32,.04]],k.hat)}}
]
const moss=0x7f8f46,cream=0xf5e8c9
export const squirrel:readonly Newcomer[]=[
 {name:'깍지',build:{top:0xd9a860,bottom:0x8a5a34,shoe:0x5d3c26,style:'tee',legs:'shorts',pose:'free',girth:.96,tall:.84,head:[1.06,.95]},
  face:{eyes:'big',iris:'#8a5a30',mouth:'cat',blush:'#f2a27c',mark:'freckles'},
  wear(k){k.ears(1.3);k.hair.rings(0x6b4229,[[-.24,.66,.36,0,-.2],[.2,.7,.5,0,-.08]],22,.86);k.fringe(0x6b4229,[.14,.08,.15,.08,.14])
   // An acorn cup with its scales and stalk.
   const c=0x8b5a33;k.hat.rings(c,soft([[.2,.74,.61],[.28,.8,.66],[.5,.72,.6],[.7,.44,.37],[.78,.02,.02]]),28,.95)
   for(let r=0;r<4;r++)k.ring(14-r*3,.79-r*.13-.03*r*r*.6,.655-r*.11-.025*r*r*.6,(x,z,i)=>k.hat.bead(i%2?shade(c,.16):shade(c,-.08),x,.3+r*.14,z,.105,.07,.085),r*.23,r*.23+Math.PI*2);k.tube(k.hat,0x6b4229,[[0,.76,0],[.02,.9,0],[.1,1,0]],.05,.045)}},
 {name:'단이',build:{top:0xe8803c,bottom:0xc9552c,shoe:0x7a3a24,style:'dress',legs:'socks',pose:'free',girth:.92,head:[.94,1.01]},
  face:{eyes:'jewel',iris:'#b0622a',brows:'up',mouth:'sweet',lips:'#dd6a55',blush:'#f4a083'},
  wear(k){const c=0xb5482c;k.ears(.9);k.cap(c);k.waves(c,.96,.6,.12);k.parted(c,-1)
   // A crown of turning leaves, the brightest one in front.
   k.ring(9,.655,.54,(x,z,i)=>{const w=[0xf0b54a,0xe2703a,0xd9542e,0xf4cf62][i%4]!;for(const [u,l] of [[-.7,.13],[0,.2],[.7,.13]] as const)k.hat.sweep(w,[[x,.38,z],[x+Math.sin(u)*l*.6,.38+Math.cos(u)*l*.6,z*1.03],[x+Math.sin(u)*l,.38+Math.cos(u)*l,z*1.03]],.05,.006)},-1.75,1.75)
   k.body.rings(cream,[[.84,.24,.19],[.88,.25,.2],[.92,.16,.15]],20,.86);k.body.bead(0xd9542e,0,.84,.215,.06,.05,.03)}},
 {name:'송이',build:{top:cream,bottom:0xe3cfa4,shoe:0x9a6a45,style:'robe',legs:'hidden',pose:'free',girth:.96,tall:.86,head:[1,.98]},
  face:{eyes:'wide',brows:'worry',mouth:'frown',blush:'#f0a090'},
  wear(k){k.ears();k.hair.rings(0xe9d6b0,[[-.3,.66,.36,0,-.2],[.1,.7,.5,0,-.1]],22,.86);k.fringe(0xe9d6b0,[.1,.1,.1,.1,.1])
   // A mushroom cap wide enough to hide under.
   const c=0xc8503a;k.hat.rings(0xf3e6c8,[[.2,.66,.55],[.24,.98,.86],[.28,1.02,.9]],32,1);k.hat.rings(c,soft([[.25,1.04,.92],[.32,1.1,.97],[.54,.94,.83],[.78,.52,.46],[.86,.03,.03]]),32,1)
   for(const [a,r,y,s] of [[.1,.86,.56,.13],[1.1,.96,.46,.1],[-.9,.9,.52,.12],[.55,.5,.78,.1],[-.5,.42,.82,.11],[2.3,.9,.52,.13],[-2.2,.9,.52,.12],[3.1,.7,.7,.12]] as const)k.hat.bead(0xfff3dc,Math.sin(a)*r,y,Math.cos(a)*r*.88,s,s*.6,s)}},
 {name:'장작',build:{top:0xb23a2e,bottom:0x4b4a5a,shoe:0x5d3c26,style:'tee',legs:'pants',pose:'squat',girth:1.32,head:[1,.95],arms:1.45,sleeve:0xb23a2e,tall:1.04},
  face:{eyes:'smile',brows:'thick',hair:'#7a3f22',mouth:'grin',blush:'#ef9a7c'},
  wear(k){const c=0x8d4a28;k.ears(1.2);k.beard(c,.78,.34);k.hair.rings(c,[[-.2,.67,.36,0,-.2],[.2,.7,.5,0,-.08]],22,.86)
   k.dome(moss,.78,.22,1.02);k.band(shade(moss,-.2),.17,.14,1.02)
   // Three split logs ride on the back.
   for(const [y,z] of [[.52,-.36],[.52,-.58],[.72,-.47]] as const){k.tube(k.body,0x7a5236,[[-.42,y,z],[.42,y,z]],.115);for(const x of [-1,1]){k.body.bead(0xe6c08a,x*.5,y,z,.045,.095,.095);k.body.bead(0xb98650,x*.53,y,z,.025,.045,.045)}}
   for(const x of [-1,1])k.tube(k.body,0x5d3c26,[[x*.22,.9,-.2],[x*.25,.88,.14],[x*.25,.6,.24]],.035)}},
 {name:'보늬',build:{top:0x8c5a3c,bottom:0x6b4229,shoe:0x4a2e1e,style:'sweater',legs:'pants',pose:'akimbo',girth:.98,tall:.9,head:[1.05,.94]},
  face:{eyes:'dots',brows:'angry',mouth:'pout',blush:'#ee8f74'},
  wear(k){const c=0x8f9a45;k.ears(1.1)
   // Prickly as a chestnut burr, soft when you know her.
   k.hair.rings(c,soft([[-.44,.52,.3,0,-.3],[-.2,.72,.42,0,-.22],[.16,.76,.54,0,-.1],[.36,.74,.61,0,-.02],[.6,.52,.44,0,-.02],[.72,.03,.03,0,-.02]]),26,.92)
   for(let i=0;i<74;i++){const y=-.35+1.05*(i/73),a=i*2.4,w=y<.2?.74:.76*Math.sqrt(Math.max(.02,1-((y-.2)/.54)**2)),x=Math.sin(a)*w,z=Math.cos(a)*w*.82-.05;if(y<.28&&z>.1)continue;const q=1.24;k.tube(k.hair,shade(c,.2),[[x,y,z],[x*q,y+(y-.05)*.24,z*q]],.034,.006)}
   k.hat.bead(0x7a3f22,.42,.42,.5,.13,.12,.09);k.hat.bead(0xe9c79a,.42,.34,.53,.08,.045,.06)}},
 {name:'바삭',build:{top:0xc98a3c,bottom:0x9a6a2e,shoe:0x5d3c26,style:'cloak',legs:'hidden',pose:'carry',girth:1,tall:1.02,head:[.94,1.02]},
  face:{eyes:'smile',brows:'white',mouth:'curl',mark:'glasses',blush:'#eaa27e'},
  wear(k){k.ears(1.2);k.beard(0xece4d4,.56,.2);for(const x of [-1,1])k.puff(0xece4d4,[[x*.62,.12,-.08,.16],[x*.58,-.08,-.18,.18]])
   // A cloak and wide hat of dry leaves; every step rustles.
   const colours=[0xd9542e,0xe59a34,0xb8722f,0xf0b54a];for(let r=0;r<4;r++)k.ring(14-r*2,.56-r*.055,.46-r*.05,(x,z,i)=>k.body.rings(colours[(i+r)%4]!,[[.1+r*.2,.012,.012,x*1.05,z*1.05],[.2+r*.2,.09,.035,x*1.03,z*1.03],[.34+r*.2,.02,.02,x*.9,z*.9]],8),r*.3,r*.3+Math.PI*2)
   k.hat.rings(0xb8722f,soft([[.24,.96,.82],[.29,.98,.84],[.4,.6,.5],[.66,.44,.37],[.74,.02,.02]]),28,1);k.band(0x7a3f22,.38,.08,.86);k.ring(16,.92,.78,(x,z,i)=>k.hat.bead(colours[i%4]!,x,.27,z,.15,.03,.1))
   k.tube(k.hand,0x8a5a34,[[-.17,-.66,.12],[-.17,1.0,.12]],.028);k.hand.rings(0xd9a860,[[-.92,.17,.08,-.17,.12],[-.7,.12,.07,-.17,.12],[-.56,.04,.04,-.17,.12]],12)}}
]
