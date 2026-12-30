import {ball,both,limb,melt,trim} from '../parts/soft-form.ts'
import {apron,brow,cheeks,cloth,mix,nose,patch,pocket,sleeve,smile,trunk,type Plan} from '../people/animal-crew.ts'

// 새순이: a fawn who gardens. Straw hat with a flower, two buds of antler that
// have really sprouted leaves, white spots down the back.
export function fawn():Plan{
 const coat=0xc98a56,deep=0xa86d42,cream=0xfff0dc,leaf=0x5fb35c,straw=0xf0cf83
 const head=melt(.12,ball(0,.03,-.01,.46,.45,.43),both(ball(.24,-.15,.13,.22,.18,.23)),ball(0,-.15,.36,.15,.12,.17))
 const ears=both(melt(.05,ball(.56,.14,-.06,.2,.1,.06,.25),ball(.42,.1,-.04,.1,.09,.08)))
 const body=melt(.08,trunk({wide:.35,tall:.38,deep:.3,leg:.12,foot:[.125,.08,.17]}),ball(0,.42,-.33,.1,.13,.09))
 return {head:[
  {form:head,paint:(_x,y,z)=>mix(coat,deep,(y-.15)*1.3-z*.4)},{form:ears,paint:coat,cell:.042},
  patch(ears,both(ball(.57,.14,.0,.15,.065,.08,.25)),0xf6c3ae,.012),
  patch(head,melt(.05,ball(0,-.2,.42,.17,.13,.26),both(ball(.17,-.08,.4,.11,.09,.2))),cream,.013),
  patch(head,both((x,y,z)=>Math.min(...[[.1,.27],[.2,.24],[.15,.19]].map(([a,b])=>Math.hypot(x-a!,y-b!)))-.026+(z<.2?1:0)),cream,.012,.03),
  cheeks(head,.33,-.14,.33),smile(-.235,.52,.06),brow(.19,.2,.4,.14,deep,.05),
  // Straw hat, pushed back, with a green band.
  {form:trim(ball(0,.36,-.1,.33,.3,.31),(_x,y)=>.38-y,.05),paint:(_x,y)=>mix(straw,0xfbe6ae,Math.sin(y*70)*.5+.4),cell:.04},
  {form:ball(0,.39,-.1,.6,.06,.53,0,.1),paint:(x,_y,z)=>mix(straw,0xd9ad5c,Math.sin(Math.hypot(x,z+.1)*60)*.35+.3),cell:.036},
  {form:trim(ball(0,.36,-.1,.345,.31,.325),(_x,y)=>Math.max(.4-y,y-.49),.02),paint:leaf,cell:.034},
  ...[0,1,2,3,4].map(i=>({form:ball(.2+.07*Math.cos(i*1.257),.5+.07*Math.sin(i*1.257),.17,.045,.045,.025),paint:0xff9fc0,cell:.024})),{form:ball(.2,.5,.195,.035),paint:0xffd34f,cell:.022},
  // Little antlers in leaf.
  {form:both(melt(.02,limb([[.33,.36,-.12],[.4,.6,-.14],[.46,.78,-.12]],[.04,.032,.022]),limb([[.39,.58,-.14],[.53,.68,-.1]],[.028,.02]))),paint:0x8d6240,cell:.028},
  {form:both(melt(.01,ball(.49,.84,-.11,.075,.035,.045,.7),ball(.41,.84,-.12,.065,.03,.04,-.8),ball(.6,.71,-.08,.065,.03,.04,.3))),paint:leaf,cell:.024}
 ],headShine:[nose(0,-.12,.525,.055,.04,0x5a3a35)],
 body:[{form:body,paint:(_x,_y,z)=>mix(coat,cream,(z-.12)*6)},
  patch(body,(x,y,z)=>Math.min(...[[.12,.62],[-.13,.66],[.2,.47],[-.2,.5],[.03,.52]].map(([a,b])=>Math.hypot(x-a!,y-b!)))-.034+(z>-.05?1:0),cream,.012,.032),
  patch(body,(_x,y)=>y-.11,0x6b4736,.03),...apron(body,0x6fb96a,0xfff3d8),pocket(body,0,.44,.15,.09,0x4f9a57),
  ...[-1,0,1].map(i=>cloth(body,ball(i*.055,.55+.015*(1-Math.abs(i)),.32,.02,.06,.05,-i*.4),i?0xffd04f:0xff8fab,.06,.02))],
 arm(s){const {pieces}=sleeve(s,coat,0xfff3d8,cream,.092,.31)
  if(s>0)pieces.push({form:melt(.02,ball(.1,-.42,.21,.12,.1,.1),limb([[.18,-.4,.25],[.3,-.31,.34]],[.028,.022]),ball(.32,-.29,.36,.045,.045,.03)),paint:0x4fa3a8,cell:.026})
  return pieces},
 eye:{x:.195,y:.02,z:.405,r:.07}}
}
// 퐁이: a frog in a yellow raincoat, who has promised not to eat anyone.
export function frog():Plan{
 const skin=0x79bf58,deep=0x4d9450,belly=0xf2f3c4,coat=0xffcb3d,trimmed=0xe39a24
 const head=melt(.12,ball(0,-.02,0,.55,.37,.42),both(ball(.27,-.14,.13,.27,.18,.25)),both(ball(.27,.3,.12,.19,.19,.18)))
 const body=trunk({wide:.4,tall:.38,deep:.33,leg:.15,foot:[.19,.07,.25]})
 return {head:[
  {form:head,paint:(_x,y,z)=>mix(skin,deep,(y-.2)*.9-z*.7)},
  patch(head,(x,y,z)=>Math.max(y+.17+.05*Math.cos(x*4),-z+.02),belly,.012),
  patch(head,(x,y,z)=>Math.min(...[[-.12,.3],[.1,.33],[0,.27]].map(([a,b])=>Math.hypot(x-a!,z-.05,y-b!)))-.05,deep,.01,.03),
  cheeks(head,.4,-.08,.33,0xf59b8f),
  {form:both(limb([[0,-.17,.475],[.14,-.18,.46],[.29,-.12,.4],[.37,-.05,.33]],[.013,.014,.014,.008])),paint:0x3d6b3c,cell:.018},
  {form:both(ball(.035,-.03,.475,.013)),paint:0x3d6b3c,cell:.014},
  // White of the eye, so the round pupils sit up high.
  patch(head,both(ball(.275,.3,.29,.15,.15,.12)),0xfffdf2,.016,.032),
  // A hood thrown back, and a sprig of clover behind one eye.
  {form:melt(.03,ball(-.05,.42,.02,.06,.03,.045,.5),ball(.05,.44,.0,.06,.03,.045,-.4),ball(0,.5,.02,.045,.055,.03)),paint:0x3f9a4e,cell:.024}
 ],
 body:[{form:body,paint:(_x,_y,z)=>mix(skin,belly,(z-.1)*5)},
  cloth(body,(x,y,z)=>Math.max(.26-y-.02*Math.cos(Math.atan2(x,z)*6),y-.93),coat,.045),
  cloth(body,(x,y)=>Math.max(Math.abs(y-.28)-.022,y-.93),trimmed,.055),
  cloth(body,(x,y,z)=>Math.max(Math.abs(x)-.022,.28-y,y-.9,.05-z),trimmed,.054,.03),
  {form:melt(.05,ball(0,.96,-.12,.33,.09,.24),ball(0,.92,-.28,.2,.13,.12)),paint:coat,cell:.042},
  pocket(body,.2,.45,.085,.07,0xffdd7a),pocket(body,-.2,.45,.085,.07,0xffdd7a),
  cloth(body,(_x,y)=>y-.15,0xd9534a,.05)],
 shine:[{form:(x,y,z)=>Math.min(...[.42,.58,.74].map(v=>Math.hypot(x-.07,y-v,z-.375)))-.027,paint:0xfff6d8,cell:.018}],
 arm(s){const {pieces}=sleeve(s,coat,0xffdd7a,skin,.108,.31)
  // A magnifying glass for the smallest visitors.
  if(s>0)pieces.push({form:limb([[.09,-.38,.16],[.12,-.2,.3]],[.026,.024]),paint:0x8a5a36,cell:.022},{form:(x,y,z)=>Math.hypot(Math.hypot(x-.14,(y+.09)*.9)-.115,(z-.37))-.022,paint:0xe8b14a,cell:.022},{form:ball(.14,-.095,.37,.1,.11,.012),paint:0xcdeef5,cell:.02})
  return pieces},
 eye:{x:.275,y:.3,z:.3,r:.082}}
}
