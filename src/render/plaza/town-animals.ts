import * as T from 'three'
import {ball,block,both,hoop,limb,melt,trim,type Field} from '../parts/soft-form.ts'
import {apron,brow,cheeks,cloth,joinCrew,mix,nose,patch,pocket,sleeve,smile,trunk,type LateAnimal,type Plan} from '../people/animal-crew.ts'

import {otter} from '../harbor-town/otter.ts'
import {fawn,frog} from '../plaza-gardens/keepers.ts'
import {capybaraPlan} from '../bathhouse/capybara-plan.ts'
// Keepers of the three later shops, built exactly like the rest of the crew.
const white=0xfffaf0,cream=0xfff1d8,gold=0xe6b04a
const late:Record<LateAnimal,(coat?:number)=>Plan>={
 otter,fawn,frog,capybara:capybaraPlan,
 // 셈이: an owl who counts everything twice. Round glasses, waistcoat, bow tie.
 owl(){
  const brown=0x9a7356,deep=0x6a4b3c,pale=0xf3dfbe
  const head=melt(.12,ball(0,.02,0,.52,.46,.45),both(melt(.04,ball(.33,.36,.02,.13,.13,.1,-.5),limb([[.35,.4,.02],[.45,.58,-.02]],[.1,.02]))),both(ball(.24,-.08,.2,.24,.24,.22)))
  const body=melt(.1,trunk({wide:.38,tall:.39,deep:.33,leg:.09,foot:[.02,.02,.02]}),limb([[0,.32,-.26],[0,.22,-.46]],[.15,.07]))
  const feet=both(melt(.03,limb([[.15,.22,.02],[.16,.05,.04]],[.07,.05]),...[-1,0,1].map(k=>limb([[.16,.045,.05],[.16+k*.08,.035,.2]],[.045,.034]))))
  // Feather scallops: rows of soft arcs over the chest.
  const scallop:Field=(x,y,z)=>Math.max(.012-Math.abs(((y*9+Math.abs(((x*7+(Math.floor(y*9)%2)*.5)%1+1)%1-.5)*1.1)%1+1)%1-.5)*.05,.1-z)
  return {head:[
   {form:head,paint:(_,y,z)=>mix(brown,deep,(y-.1)*1.3-z*.5)},
   patch(head,both(ball(.215,-.015,.42,.205,.215,.3)),pale,.016),
   patch(head,both((x,y,z)=>Math.max(Math.abs(Math.hypot(x-.215,(y+.015)*.95)-.19)-.016,.15-z)),0xc79d74,.022,.036),
   patch(head,melt(.03,limb([[0,.3,.36],[0,.02,.5]],[.05,.05])),deep,.02),
   {form:melt(.02,limb([[0,-.06,.45],[0,-.1,.535],[0,-.17,.535]],[.062,.05,.012])),paint:0xf2a63c,cell:.026},
   cheeks(head,.37,-.17,.34),brow(.215,.235,.4,-.2,deep,.09)
  ],headShine:[{form:both(hoop(.205,.005,.492,.128,.0155,1,Math.PI/2)),paint:gold,cell:.018},{form:limb([[-.08,.02,.5],[0,.035,.515],[.08,.02,.5]],[.013,.013,.013]),paint:gold,cell:.018},
   {form:both(limb([[.33,.02,.47],[.46,.05,.3],[.51,.06,.08]],[.012,.012,.012])),paint:gold,cell:.02}],
  body:[{form:body,paint:(_x,_y,z)=>mix(brown,pale,(z-.12)*6)},patch(body,scallop,0xc79d74,.012,.034),{form:feet,paint:0xf2a63c,cell:.034},
   // Waistcoat: open front, two points below, back buckle.
   cloth(body,(x,y,z)=>Math.max(.4-.1*Math.max(0,.18-Math.abs(Math.abs(x)-.13))*(z>0?3:0)-y,y-.9,z>0?.065-Math.abs(x)+.32*Math.max(0,y-.66):-1),0x1f7560,.036),
   cloth(body,both(block(.21,.52,.28,.06,.014,.2,.008)),0xf1cf7a,.046,.03),
   {form:both(melt(.02,ball(.085,.925,.3,.08,.055,.04,.32))),paint:0xc8483f,cell:.026},{form:ball(0,.925,.325,.033,.036,.03),paint:0xa5352f,cell:.022}],
  shine:[{form:(x,y,z)=>Math.min(...[.5,.6,.7].map(v=>Math.hypot(x-.105,y-v,z-.365)))-.024,paint:0xffd36a,cell:.018},
   {form:limb([[.13,.51,.365],[.2,.455,.365],[.265,.5,.33]],[.01,.01,.01]),paint:0xffd36a,cell:.014}],
  arm(s){const wing=melt(.04,limb([[0,.02,0],[s*.1,-.18,.01],[s*.1,-.4,.03]],[.095,.12,.045]),limb([[s*.07,-.2,-.05],[s*.08,-.36,-.08]],[.08,.03]))
   return [{form:wing,paint:(_,y)=>mix(brown,deep,-y*2.4),cell:.042},patch(wing,(x,y)=>Math.abs(((y*8+Math.abs(x)*3)%1+1)%1-.5)-.12,0xb58b69,.01,.034)]},
  eye:{x:.2,y:.005,z:.455,r:.082}}
 },
 // 몽실이: a lop-eared rabbit with a groomer's apron and a comb.
 rabbit(){
  const fur=0xfaf0e6,shade=0xe3c9b6,pink=0xf3b0b0,coat=0xe98aa5
  const head=melt(.12,ball(0,.02,0,.49,.45,.43),both(ball(.27,-.15,.14,.23,.18,.23)),ball(0,-.13,.36,.13,.1,.12))
  const ears=both(melt(.06,limb([[.2,.38,-.03],[.4,.5,-.03],[.55,.3,.0],[.58,-.02,.05],[.55,-.22,.08]],[.09,.12,.13,.135,.09])))
  const body=trunk({wide:.36,tall:.37,deep:.31,leg:.125,foot:[.13,.075,.24]})
  return {head:[
   {form:head,paint:(_,y,z)=>mix(fur,shade,-z*1.1-y*.2)},{form:ears,paint:(_,y)=>mix(fur,shade,.75-y*1.3),cell:.045},
   patch(ears,both(limb([[.42,.44,.1],[.57,.28,.13],[.62,-.02,.17],[.59,-.16,.18]],[.05,.075,.08,.05])),pink,.012),
   // A tuft of fringe and a ribbon at one ear.
   {form:melt(.04,...[-1,0,1].map(k=>limb([[k*.05,.42,.1],[k*.09,.36,.33],[k*.1,.27,.4]],[.085,.06,.02]))),paint:white,cell:.036},
   {form:melt(.02,ball(-.38,.47,.13,.1,.07,.045,.5),ball(-.22,.52,.15,.1,.07,.045,-.35)),paint:coat,cell:.03},{form:ball(-.3,.49,.18,.038),paint:0xffd36a,cell:.024},
   cheeks(head,.35,-.14,.37,0xf7a9a4),smile(-.205,.465,.055),
   {form:both(block(.026,-.262,.45,.024,.04,.016,.01)),paint:0xffffff,cell:.018}
  ],headShine:[nose(0,-.095,.485,.046,.034,0xd9707c)],
  body:[{form:body,paint:(_x,_y,z)=>mix(fur,white,z*4)},{form:melt(.04,ball(0,.33,-.36,.15,.15,.13),ball(.06,.4,-.42,.08,.08,.07),ball(-.07,.3,-.43,.08,.08,.07)),paint:white,cell:.045},
   ...apron(body,coat,cream),pocket(body,0,.42,.17,.09,0xfbd3dc),
   // A paw print stitched on the pocket.
   ...[[0,.405,.036,.028],[-.045,.45,.016,.018],[0,.465,.016,.018],[.045,.45,.016,.018]].map(([x,y,w,h])=>cloth(body,ball(x!,y!,.3,w!,h!,.2),0xc9547a,.062,.02))],
  arm(s){const {pieces}=sleeve(s,fur,0xfbd3dc,fur,.1,.31)
   if(s>0)pieces.push({form:melt(.008,block(.09,-.3,.2,.025,.15,.02,.01),block(.135,-.2,.2,.05,.03,.02,.01)),paint:0x3f8a84,cell:.02},{form:(x,y,z)=>Math.max(block(.15,-.2,.2,.05,.075,.012,.004)(x,y,z),.006-Math.abs(((y*52)%1+1)%1-.5)*.022),paint:0x3f8a84,cell:.014})
   return pieces},
  eye:{x:.205,y:.035,z:.41,r:.072}}
 },
 // 우직이: a badger in overalls and a miner's helmet with a lamp.
 badger(){
  const grey=0x77727c,dark=0x35313a,snow=0xfbf3e6
  const head=melt(.12,ball(0,.01,-.01,.53,.45,.46),both(ball(.3,-.17,.12,.25,.19,.25)),limb([[0,-.12,.3],[0,-.11,.47]],[.2,.12]),both(ball(.43,.24,-.06,.11,.12,.07)))
  const body=trunk({wide:.43,tall:.38,deep:.36,leg:.15,foot:[.155,.09,.21]})
  const boots:Field=(_x,y)=>y-.17
  const straps:Field=(x,y)=>Math.max(Math.abs(Math.abs(x)-.18)-.045,.6-y)
  return {head:[
   {form:head,paint:snow},
   // Two dark bands run over the eyes to the ears.
   patch(head,both(melt(.04,limb([[.12,-.13,.52],[.23,.04,.44],[.35,.24,.2],[.4,.32,-.1]],[.055,.115,.135,.12]))),dark,.014),
   patch(head,(_x,_y,z)=>z+.16,grey,.012),patch(head,both(ball(.44,.25,.03,.055,.065,.06)),0xe5bfae,.014),
   cheeks(head,.4,-.17,.3),smile(-.245,.53,.08),
   // Helmet: a dome, a rolled brim and a ridge.
   {form:trim(ball(0,.33,-.03,.46,.33,.45),(_x,y)=>.33-y,.05),paint:(_x,y)=>mix(0xe39a2d,0xf6bb4a,(y-.3)*3),cell:.045},
   {form:hoop(0,.345,-.01,.435,.036,1.02),paint:0xc97f22,cell:.036},
   {form:melt(.02,limb([[0,.44,.38],[0,.64,.16],[0,.665,-.1],[0,.5,-.42]],[.034,.036,.036,.03])),paint:0xc97f22,cell:.034}
  ],headShine:[nose(0,-.09,.585,.075,.052),{form:hoop(0,.475,.42,.085,.022,1,Math.PI/2-.15),paint:0x7b838c,cell:.022},{form:ball(0,.475,.415,.075,.075,.045),paint:0xfff0a8,cell:.026}],
  body:[{form:body,paint:(_x,y)=>mix(dark,grey,y*1.6)},patch(body,(x,y,z)=>Math.max(ball(0,.8,.2,.2,.18,.3)(x,y,z)),snow,.012),
   cloth(body,(x,y,z)=>Math.max(.14-y,y-.6-.2*T.MathUtils.smoothstep(z,-.02,.16)*T.MathUtils.smoothstep(.34-Math.abs(x),0,.1)),0x4d6f8f,.036),
   cloth(body,straps,0x3c5873,.046),pocket(body,0,.65,.14,.09,0x6b8cab),cloth(body,boots,0x7a4d2c,.05),
   cloth(body,(_x,y)=>Math.abs(y-.43)-.03,0x7a4d2c,.05)],
  shine:[{form:both(ball(.2,.79,.395,.036,.036,.022)),paint:0xffd36a,cell:.02},{form:block(0,.43,.415,.05,.04,.02,.012),paint:0xffd36a,cell:.022}],
  arm(s){const {pieces}=sleeve(s,grey,0xd8604f,dark,.12,.34);return pieces},
  eye:{x:.205,y:.03,z:.445,r:.062}}
 }
}
export const joinLateAnimals=()=>joinCrew(late)
