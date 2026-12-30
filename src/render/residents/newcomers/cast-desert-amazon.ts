import {shade,soft,type Newcomer} from './kit.ts'
import {skin} from '../../people/folk-spec.ts'
const honey=0xf2b632,brown=0x6b4630
export const desert:readonly Newcomer[]=[
 {name:'선인',build:{top:0x5f9d52,bottom:0x4c8445,shoe:0xb87443,style:'tee',legs:'pants',pose:'spread',girth:.98,head:[.96,1]},
  face:{eyes:'dots',brows:'up',mouth:'flat',blush:'#f0a27f'},
  wear(k){k.ears();const g=0x62a457
   // A ribbed cactus with two arms and one stubborn flower.
   k.hat.rings(g,soft([[.12,.71,.585],[.24,.74,.61],[.5,.66,.55],[.8,.44,.38],[1,.2,.18],[1.04,.02,.02]]),30,.95)
   k.ring(13,.73,.605,(x,z)=>{for(let j=0;j<5;j++){const q=1-.02*j-.05*j*j;k.hat.bead(shade(g,.25),x*q*1.01,.24+j*.14,z*q*1.01,.02,.035,.02)}})
   for(const x of [-1,1]){k.tube(k.hat,g,[[x*.6,.42,0],[x*.86,.44,0],[x*.94,.62,0],[x*.94,.8,0]],.12,.1)}
   k.puff(0xf0668a,[[.16,1.06,.06,.08],[.26,1.02,.02,.08],[.2,1.02,-.08,.08],[.08,1.02,-.06,.08],[.07,1.05,.05,.08]],k.hat);k.hat.bead(0xffd873,.155,1.09,0,.055,.05,.055)}},
 {name:'혹이',build:{top:0xc98f55,bottom:0xf4ead2,shoe:0x7a4f33,style:'coat',legs:'balloon',pose:'free',girth:1.1,head:[1.12,.9]},
  face:{eyes:'lids',mouth:'wavy',blush:'#e79a76',mark:'freckles'},
  wear(k){const c=0xc98f55
   k.hat.rings(c,soft([[-.6,.44,.3,0,-.28],[-.36,.72,.5,0,-.25],[0,.81,.59,0,-.22],[.34,.77,.6,0,-.17],[.58,.56,.47,0,-.08],[.72,.04,.04,0,-.04]]),30,.92)
   k.ring(20,.72,.6,(x,y,i)=>k.hat.bead(i%2?shade(c,.2):shade(c,.1),x,y+.02,.29-.1*Math.abs(x),.1,.1,.11))
   for(const x of [-1,1]){k.hat.bead(c,x*.66,.58,-.12,.13,.18,.08);k.hat.bead(0xf3cfa4,x*.66,.57,-.055,.075,.115,.04)}
   k.puff(0x8a5a36,[[0,.76,-.02,.12],[.1,.8,.02,.09],[-.09,.79,.03,.09]],k.hat)
   // Two humps packed on the back, strapped like a rucksack.
   k.body.bead(c,0,.78,-.34,.25,.26,.2);k.body.bead(shade(c,-.1),0,.42,-.34,.24,.22,.19);for(const x of [-1,1])k.tube(k.body,brown,[[x*.17,.87,-.16],[x*.19,.86,.12],[x*.19,.62,.235]],.03)}},
 {name:'대추',build:{top:0xb5532f,bottom:0x94411f,shoe:0x6e3a22,style:'drape',legs:'hidden',pose:'free',girth:1.04,head:[1.02,.98],sleeve:skin},
  face:{eyes:'smile',brows:'up',mouth:'curl',blush:'#ef9a78',mark:'mole'},
  wear(k){const c=0x4a2f26;k.ears(1.15);k.cap(c);k.long(c,.72,.5);for(const x of [-1,1])k.hat.bead(honey,x*.75,-.24,.03,.06,.06,.03)
   // A date basket balanced on a coiled cloth.
   k.hat.rings(honey,[[.54,.3,.3],[.6,.4,.36],[.67,.36,.33]],20,1);k.hat.rings(0xc78d4c,soft([[.66,.42,.4],[.78,.54,.5],[.92,.62,.57],[.95,.55,.5]]),26,1);k.ring(18,.6,.555,(x,z,i)=>k.hat.bead(i%2?0xe0ad68:0x9c6a35,x,.93,z,.11,.045,.05))
   for(let i=0;i<16;i++){const a=i*2.4,r=.13*Math.sqrt(i)*.95;k.hat.bead(i%3?0x7b2f1f:0xa8492a,Math.sin(a)*r,1.0+.13*(1-r*1.7),Math.cos(a)*r,.09,.06,.07)}}},
 {name:'하늬',build:{top:0xf3b58e,bottom:0xe58f63,shoe:honey,style:'drape',legs:'hidden',pose:'free',girth:.92,tall:1.05,head:[.9,1.03],sleeve:skin},
  face:{eyes:'jewel',iris:'#b5732f',brows:'up',mouth:'sweet',lips:'#e07560',blush:'#f4a183',mark:'mole'},
  wear(k){const c=0x5c3426,veil=0xfbd9b8;k.ears(.9);k.cap(c);k.waves(c,1.06,.58);k.parted(c)
   // A light veil the west wind keeps lifting, and a chain of gold drops.
   k.hat.rings(veil,soft([[-.5,.62,.2,0,-.52],[-.1,.7,.3,0,-.42],[.3,.7,.4,0,-.26],[.54,.5,.36,0,-.12],[.68,.22,.2,0,-.06],[.71,.02,.02,0,-.06]]),26,.9);for(const x of [-1,1])k.hat.sweep(shade(veil,-.06),[[x*.55,-.4,-.5],[x*.68,-.62,-.6],[x*.66,-.86,-.72],[x*.86,-1,-.86]],.12,.02)
   k.ring(15,.655,.55,(x,z)=>k.hat.bead(honey,x,.36+.05*Math.abs(x),z+.02,.024,.024,.02),-1.2,1.2);k.hat.bead(honey,0,.3,.59,.05,.07,.03);k.hat.bead(0x3fa39a,0,.3,.612,.03,.045,.02)
   for(const x of [-1,1])k.hat.sweep(honey,[[x*.7,-.18,.05],[x*.72,-.3,.06],[x*.7,-.42,.05]],.03,.045)}},
 {name:'신기',build:{top:0xfaf1dc,bottom:0xd96a35,shoe:0xb5532f,style:'tee',legs:'balloon',pose:'free',girth:1.12,head:[1.06,.95]},
  face:{eyes:'lash',brows:'cocked',mouth:'smirk',hair:'#3a2a28'},
  wear(k){k.ears(1.2);const t=0xe5683a
   // Lobes of wound silk rise to a point, a feather stuck in the front.
   for(let r=0;r<3;r++)k.ring(9-r*2,.66-r*.19,.55-r*.16,(x,z,i)=>k.hat.bead((i+r)%2?t:shade(t,.16),x,.35+r*.2,z,.25-r*.02,.17,.23-r*.02),r*.5,r*.5+Math.PI*2)
   k.hat.rings(t,soft([[.7,.24,.22],[.92,.16,.14],[1.06,.012,.012,.03]]),14)
   k.hat.bead(honey,0,.42,.76,.11,.11,.05);k.hat.bead(0x3f9aa0,0,.42,.795,.07,.07,.04);k.hat.rings(0xfff6df,soft([[.5,.02,.015,0,.76],[.72,.1,.02,.02,.78],[.96,.09,.02,.06,.74],[1.12,.01,.01,.16,.68]]),10)
   for(const x of [-1,1])k.tube(k.hair,0x3a2a28,[[0,-.2,.575],[x*.17,-.24,.56],[x*.33,-.2,.5],[x*.42,-.1,.46]],.045,.014)
   k.body.rings(0x9c3f2a,[[.42,.262,.2],[.47,.27,.21],[.54,.262,.2]],18,.86)}},
 {name:'아지',build:{top:0xf6c65c,bottom:0xb87443,shoe:0x8d5a38,style:'tee',legs:'shorts',pose:'spread',girth:.92,tall:.78,head:[1.1,.92],sleeve:skin},
  face:{eyes:'wide',mouth:'tongue',blush:'#f6a07f',mark:'freckles'},
  wear(k){k.ears(1.6);const pot=0xc8703f
   // Somebody's water jar, worn as a helmet.
   k.hat.rings(pot,soft([[.1,.74,.61],[.18,.77,.64],[.24,.7,.58],[.42,.8,.67],[.66,.72,.6],[.86,.36,.3],[.89,.02,.02]]),30,.96);k.hat.rings(0xf3d9a6,[[.4,.798,.668],[.44,.806,.676],[.48,.8,.67]],30,.96)
   k.ring(15,.79,.66,(x,z,i)=>k.hat.bead(i%2?0x8e4526:0xf3d9a6,x,.56,z,.05,.05,.04));for(const x of [-1,1])k.tube(k.hat,pot,[[x*.76,.34,0],[x*.98,.4,0],[x*.94,.6,0],[x*.7,.62,0]],.05)}}
]
const leaf=0x4fa05a,pine=0x1f6b40,bark=0x5b3d2c
export const amazon:readonly Newcomer[]=[
 {name:'망고',build:{top:0xf6e7c0,bottom:0x3f8f55,shoe:0x7a5538,style:'dress',legs:'bare',pose:'akimbo',girth:.95,tall:.88,head:[1.08,.93]},
  face:{eyes:'big',iris:'#c9742a',brows:'cocked',mouth:'fang',blush:'#f7a26e'},
  wear(k){k.ears(1.2);const a=0xf5a237
   // A mango of hair, ripe on one side, with its leaf still on.
   k.hair.rings(a,soft([[.1,.72,.55,0,-.08],[.24,.8,.65,0,-.03],[.5,.74,.6,.03,-.03],[.78,.5,.42,.1,-.03],[.93,.2,.18,.16,-.03],[.96,.02,.02,.18,-.03]]),30,.96);k.hair.rings(0xee7038,soft([[.2,.05,.1,.68,.08],[.32,.17,.4,.63,.06],[.52,.2,.42,.53,.03],[.68,.16,.3,.42,0],[.78,.02,.03,.34,-.02]]),22);k.fringe(a,[.06,.12,.05,.1])
   k.tube(k.hat,bark,[[.17,.94,-.03],[.2,1.06,-.03]],.035);k.hat.rings(leaf,soft([[1.0,.02,.02,.22,-.03],[1.08,.1,.04,.36,-.02],[1.14,.11,.04,.52,0],[1.12,.01,.01,.72,.02]]),10)}},
 {name:'덩굴',build:{top:0x2f7a4a,bottom:0x245f3b,shoe:0x5b4634,style:'gown',legs:'hidden',pose:'free',girth:.96,tall:1.1,head:[.88,1.06],sleeve:skin},
  face:{eyes:'jewel',iris:'#4f9a5c',brows:'up',mouth:'sweet',lips:'#d9687a',blush:'#f2a99a'},
  wear(k){const c=0x2c5a3a;k.ears();k.cap(c);k.parted(c);k.flower(k.hat,0xf4a3c0,-.5,.36,.4,.17)
   // Two vines for braids, leafing and flowering on the way down.
   for(const x of [-1,1])for(let i=0;i<9;i++){const y=-.05-i*.13,px=x*(.66+.05*Math.sin(i)),z=.02+i*.02;k.hair.bead(i%2?c:shade(c,.2),px,y,z,.095,.085,.09)
    if(i%2)k.hat.rings(leaf,[[y-.05,.01,.01,px+x*.18,z],[y,.075,.03,px+x*.13,z],[y+.05,.01,.02,px+x*.05,z]],8);if(i%4===2){k.puff(0xf4a3c0,[[px-.04,y,z+.1,.045],[px+.04,y,z+.1,.045],[px,y+.045,z+.1,.045],[px,y-.045,z+.1,.045]],k.hat);k.hat.bead(0xffd873,px,y,z+.13,.03,.03,.02)}}}},
 {name:'개굴',build:{top:0x6fbf5a,bottom:0x57a548,shoe:0x3d7a38,style:'tee',legs:'pants',pose:'squat',girth:1,tall:.86,head:[1.12,.88],sleeve:0x6fbf5a,arms:.95},
  face:{eyes:'wide',mouth:'curl',blush:'#f4a58c'},
  wear(k){const g=0x74c45e
   k.hat.rings(g,soft([[-.62,.46,.32,0,-.28],[-.36,.74,.52,0,-.24],[0,.82,.6,0,-.22],[.34,.78,.61,0,-.16],[.56,.58,.49,0,-.06],[.68,.04,.04,0,-.03]]),30,.92)
   k.ring(22,.71,.59,(x,y)=>k.hat.bead(shade(g,.12),x,y+.02,.3-.1*Math.abs(x),.085,.085,.1))
   // Round frog eyes keep watch on top.
   for(const x of [-1,1]){k.hat.bead(g,x*.36,.68,.08,.2,.2,.18);k.hat.bead(0xfffdf0,x*.36,.7,.2,.14,.14,.09);k.hat.bead(0x22181d,x*.36,.7,.27,.075,.085,.04)}
   k.body.bead(0xe9f2c8,0,.62,.14,.17,.18,.09)}},
 {name:'토란',build:{top:0xe7dcb8,bottom:0x8c7a5a,shoe:0x6a5138,style:'tee',legs:'shorts',pose:'carry',girth:.9,tall:.76,head:[1.1,.93]},
  face:{eyes:'big',iris:'#4d6b43',mouth:'cat',blush:'#f4a58c',mark:'freckles'},
  wear(k){const c=0x6a4a35;k.ears(1.3);k.cap(c);k.fringe(c,[.12,.12,.12,.12,.12,.12]);k.hair.rings(c,soft([[.56,.05,.05],[.68,.1,.09],[.8,.01,.01,.06]]),10)
   // One giant taro leaf serves as umbrella, held well above the hair.
   k.pole(0x7fae55,-.3,1.72,.028);const y=1.7;k.hand.rings(leaf,soft([[y-.13,.72,.66,-.05,.02],[y-.1,.74,.68,-.05,.02],[y+.02,.5,.46,-.05,.04],[y+.1,.2,.19,-.05,.06],[y+.12,.01,.01,-.05,.07]]),24,1.1)
   for(let i=0;i<7;i++){const a=i/7*6.283;k.tube(k.hand,shade(leaf,.3),[[-.05,y+.12,.07],[-.05+Math.sin(a)*.34,y+.055,.04+Math.cos(a)*.32],[-.05+Math.sin(a)*.66,y-.09,.02+Math.cos(a)*.6]],.016,.008)}}},
 {name:'부리',build:{top:0x26292e,bottom:0xf4ede0,shoe:0xe08a2c,style:'tee',legs:'shorts',pose:'free',girth:.98,head:[1,1],sleeve:skin},
  face:{eyes:'bars',brows:'angry',mouth:'grit'},
  wear(k){k.ears(1.1);const b=0x24262c
   // A toucan cap: the long beak is the peak.
   k.dome(b,.8,.14,1.02);k.hat.rings(0xfff4dc,[[.16,.36,.1,0,.52],[.3,.36,.12,0,.5],[.42,.28,.1,0,.46]],18)
   for(let i=0;i<9;i++){const u=i/8;k.hat.bead(i<6?0xf49a2e:i<7?0xe5542e:b,0,.34+.05*Math.sin(u*2.6)-.12*u*u,.6+u*.58,.2-.11*u,.145-.075*u,.11)}
   for(const x of [-1,1]){k.hat.bead(0x4fb0d8,x*.42,.44,.42,.12,.12,.06);k.hat.bead(0xfffdf0,x*.43,.44,.465,.075,.075,.04);k.hat.bead(b,x*.435,.44,.495,.04,.045,.03)}
   for(const x of [-.12,0,.12])k.hat.rings(x?b:0xd84a35,soft([[.72,.05,.05,x,-.2],[.9,.07,.04,x*1.4,-.36],[1.02,.01,.01,x*1.8,-.5]]),8)}},
 {name:'이슬',build:{top:0xf3efe2,bottom:0x7a9a5a,shoe:0x5b4634,style:'coat',legs:'pants',pose:'read',girth:.96,head:[.98,1]},
  face:{eyes:'dots',brows:'up',mouth:'oh',blush:'#f4b09a',mark:'glasses'},
  wear(k){const c=0x7b5136;k.ears();k.cap(c);k.fringe(c,[.1,.17,.2,.05]);k.hair.bead(c,-.02,.66,-.32,.27,.25,.25)
   // Sprouts grow out of the bun, one bud still shut.
   for(const [x,h] of [[-.14,.3],[.04,.42],[.2,.26]] as const){k.tube(k.hat,0x6fae4f,[[x*.5,.82,-.32],[x,.86+h*.5,-.32],[x*1.5,.86+h,-.3]],.022);k.hat.bead(x>0&&x<.1?0xf4a3c0:leaf,x*1.5,.9+h,-.3,.085,.07,.05)}
   k.body.rings(pine,[[.42,.17,.02,0,.44],[.43,.18,.03,0,.44],[.68,.18,.03,0,.5],[.69,.17,.02,0,.5]],4,.4);k.body.rings(0xfff6df,[[.46,.13,.02,0,.415],[.65,.13,.02,0,.465]],4,.4);k.body.bead(0xf3e3a8,0,.555,.492,.05,.075,.02)}}
]
