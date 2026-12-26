import * as T from 'three'
import {group} from './toys.ts'
import {ball,block,both,carveOut,grow,hoop,limb,melt,sculpt,assemble,sculptPiece,curl,trim,type Field,type Paint,type Piece,type Skin} from './soft-form.ts'
// The animals who run the shops and the park gate. Feet stand at y 0, the head
// turns about (0, 1.26, 0) and each arm swings from the shoulder.
export type Animal='raccoon'|'beaver'|'hedgehog'|'squirrel'|'mole'|'gull'|'redpanda'|'penguin'
// Their neighbours arrive with the later part of the game and join by name.
export type LateAnimal='owl'|'rabbit'|'badger'|'otter'|'fawn'|'frog'
export type Plan={head:Piece[],body:Piece[],arm:(side:number)=>Piece[],shine?:Piece[],headShine?:Piece[],armShine?:(side:number)=>Piece[],
 eye:{x:number,y:number,z:number,r:number},quills?:boolean}
const fur=new T.MeshStandardMaterial({name:'Crew fur',vertexColors:true,roughness:.93})
const gloss=new T.MeshStandardMaterial({name:'Crew gloss',vertexColors:true,roughness:.24,metalness:.08})
const ink=0x2b262c,cream=0xfff1d8,blush=0xf0a596,white=0xfffaf0
export const mix=(a:number,b:number,t:number)=>{const k=T.MathUtils.clamp(t,0,1),part=(s:number)=>Math.round((a>>s&255)*(1-k)+(b>>s&255)*k)<<s;return part(16)|part(8)|part(0)}
const shoulder=[.33,.8,.02] as const
type Build={wide:number,tall:number,deep:number,leg:number,foot:readonly [number,number,number]}
// Trunk, legs and feet melted together; a stub of neck runs up into the head.
export function trunk({wide,tall,deep,leg,foot}:Build):Field{
 return melt(.12,ball(0,.56,-.01,wide,tall,deep),ball(0,.86,0,wide*.62,.17,deep*.68),ball(0,1.0,0,.2,.16,.18),
  both(limb([[.17,.34,0],[.185,.1,.02]],[leg,leg*.86])),both(ball(.195,foot[1]*.8,.075,...foot)))
}
// A patch of another colour lies a hair above the skin it covers.
export const patch=(on:Field,where:Field,paint:Paint,lift=.012,cell=.045):Piece=>({form:grow(on,lift*.5),within:where,paint,cell})
export const cloth=(on:Field,where:Field,paint:Paint,thick=.032,cell=.045):Piece=>({form:grow(on,thick),within:where,lip:thick*1.2,paint,cell})
export const cheeks=(on:Field,x:number,y:number,z:number,c=blush)=>patch(on,both(ball(x,y,z,.1,.065,.16)),c,.009,.04)
export const nose=(x:number,y:number,z:number,w:number,h:number,c=ink):Piece=>({form:melt(.04,ball(x,y,z,w,h,h*.8),ball(x,y-h*.6,z-.01,w*.45,h*.6,h*.6)),paint:c,cell:.022})
// Two soft curves meeting under the nose.
export const smile=(y:number,z:number,w=.075,c=0x6b3f3a):Piece=>({form:both(limb([[0,y+.028,z],[w*.45,y,z+.002],[w,y+.004,z-.014],[w*1.35,y+.034,z-.04]],[.011,.013,.012,.008])),paint:c,cell:.018})
export const brow=(x:number,y:number,z:number,tilt:number,c:number,w=.075):Piece=>({form:both(limb([[x-w,y+tilt*w,z+.02],[x,y+.012,z+.012],[x+w,y-tilt*w,z-.03]],[.014,.021,.013])),paint:c,cell:.018})
export function sleeve(side:number,skin:number,cuff:number|undefined,hand:number,w=.105,reachDown=.33):{arm:Field,pieces:Piece[]}{
 const s=side,arm=melt(.05,limb([[0,.0,0],[s*.055,-.16,.03],[s*.075,-reachDown,.07]],[w*1.08,w,w*.8]),ball(s*.078,-reachDown-.035,.085,w*.98,w*.95,w),ball(s*.01,-reachDown-.005,.135,.042,.05,.05))
 const pieces:Piece[]=[{form:arm,paint:(_,y)=>mix(skin,hand,(-y-reachDown+.1)*12),cell:.045}]
 if(cuff!==undefined)pieces.push(cloth(arm,block(s*.03,-.02,0,.4,.17,.4,.03),cuff,.026))
 return {arm,pieces}
}
// Apron: a bib and skirt over the front, one strap round the neck, bow behind.
export function apron(on:Field,c:number,edge:number,low=.27):Piece[]{
 const skirt=melt(.05,block(0,.44,.2,.33,.44-low+.02,.3,.06),block(0,.74,.2,.2,.2,.3,.05))
 return [cloth(on,skirt,c,.03),cloth(on,melt(.02,block(0,.5,0,.6,.035,.6,.02)),edge,.036),
  cloth(on,(x,y)=>Math.max(Math.abs(Math.abs(x)-.15)-.03,.8-y),c,.03),
  {form:both(melt(.02,ball(.075,.52,-.36,.075,.05,.035,.35),limb([[.02,.5,-.36],[.07,.38,-.37]],[.018,.022]))),paint:edge,cell:.03}]
}
export const pocket=(on:Field,x:number,y:number,w:number,h:number,c:number):Piece=>cloth(on,block(x,y,.3,w,h,.3,.03),c,.05,.034)
const plans:Record<Animal,(coat?:number)=>Plan>&Partial<Record<LateAnimal,(coat?:number)=>Plan>>={
 raccoon(){
  const grey=0x8d8790,dark=0x3d3640,pale=0xf4ece2
  const skull=melt(.14,ball(0,.02,0,.55,.47,.46),both(ball(.4,-.14,.03,.2,.16,.24)),ball(0,-.13,.36,.19,.14,.17))
  const ears=both(melt(.05,ball(.37,.42,-.03,.15,.17,.08,-.35),ball(.42,.53,-.03,.07,.08,.05)))
  const head=melt(.07,skull,ears),body=trunk({wide:.36,tall:.37,deep:.3,leg:.13,foot:[.135,.09,.19]})
  // The tail curls up beside the body and carries its rings along its length.
  const tail=curl([[0,.3,-.26],[.24,.26,-.5],[.5,.4,-.52],[.6,.68,-.44],[.52,.9,-.36]],[.1,.16,.19,.17,.07])
  const rings=(x:number,y:number)=>.05*Math.sin(Math.atan2(y-.55,x-.2)*5.2)
  return {head:[
   {form:head,paint:grey},patch(head,both(ball(.6,-.13,.1,.17,.17,.2)),pale,.012),
   patch(head,both(ball(.27,-.035,.42,.24,.135,.3,-.42)),dark,.013),
   patch(head,melt(.05,ball(0,-.17,.45,.2,.125,.3),ball(0,.12,.45,.05,.2,.2)),pale,.017),
   patch(head,both(ball(.27,.155,.38,.17,.05,.24,-.25)),pale,.015),
   patch(head,both(ball(.375,.43,.06,.085,.1,.09,-.35)),0xd9a9a4,.012),
   smile(-.225,.525),cheeks(head,.4,-.2,.33),
   // A soft brown beret, tipped to one side.
   {form:melt(.05,ball(-.1,.47,-.03,.36,.115,.33,.16),limb([[-.13,.56,-.03],[-.16,.65,-.02]],[.03,.022])),paint:0x8a4f3a,cell:.045},
   {form:hoop(-.075,.415,-.01,.27,.034,.92,.03),paint:0x6e3c2d,cell:.034}
  ],headShine:[nose(0,-.09,.535,.058,.04)],
  body:[{form:body,paint:(_x,_y,z)=>mix(grey,pale,(z-.1)*6)},patch(body,(_x,y)=>y-.16,dark,.03),{form:tail,paint:0xa59fa8,cell:.055},patch(tail,rings,dark),
   ...apron(body,0xf6e4c3,0x8a4f3a),pocket(body,0,.44,.13,.085,0xe9cf9f),
   // Coffee dust: he always wipes his paws in the same place.
   ...[[-.17,.36,.045],[.2,.62,.03],[-.09,.66,.022],[.13,.33,.035],[-.2,.5,.02]].map(([x,y,r])=>cloth(body,ball(x!,y!,.3,r!,r!*.8,.2),0xb98454,.036,.024))],
  arm(s){const {pieces}=sleeve(s,grey,0xc9674a,dark);if(s>0)pieces.push({form:carveOut(melt(.01,ball(.1,-.37,.23,.075,.085,.075),block(.1,-.335,.23,.08,.05,.08,.03)),ball(.1,-.27,.23,.062,.06,.062),.01),paint:white,cell:.026},{form:ball(.1,-.3,.23,.06,.012,.06),paint:0x7a4a30,cell:.02});return pieces},
  eye:{x:.225,y:-.02,z:.452,r:.074}}
 },
 beaver(){
  const brown=0x9b6440,deep=0x6d4229,tan=0xe2b98c
  const head=melt(.12,ball(0,.03,-.01,.52,.47,.46),both(ball(.3,-.2,.14,.27,.21,.27)),ball(0,-.12,.36,.2,.14,.16),both(ball(.41,.36,-.05,.12,.12,.07)))
  const body=trunk({wide:.41,tall:.38,deep:.34,leg:.145,foot:[.15,.075,.22]})
  const tail=melt(.05,ball(0,.2,-.62,.24,.055,.34,0,-.42),limb([[0,.26,-.25],[0,.2,-.45]],[.12,.09]))
  return {head:[
   {form:head,paint:(_,y,z)=>mix(brown,deep,(y-.2)*1.6-(z>.2?.3:0))},
   patch(head,both(ball(.13,-.2,.42,.18,.13,.3)),tan,.014),patch(head,both(ball(.415,.37,.02,.07,.07,.08)),0xd99b86,.012),
   cheeks(head,.42,-.17,.36),smile(-.205,.545,.08),
   {form:both(block(.036,-.285,.5,.034,.062,.022,.014)),paint:0xfff3cf,cell:.022},
   brow(.24,.2,.43,.12,deep),
   // A carpenter's pencil rides behind the ear.
   {form:limb([[.5,.27,-.24],[.51,.33,.2]],[.032,.032]),paint:0xffc63f,cell:.026},
   {form:limb([[.51,.33,.2],[.512,.345,.29]],[.03,.006]),paint:(_x,_y,z)=>z>.262?ink:0xf3d3a2,cell:.018},
   {form:limb([[.5,.268,-.28],[.5,.27,-.24]],[.032,.032]),paint:0xe8736a,cell:.024}
  ],headShine:[nose(0,-.07,.525,.085,.055)],
  body:[{form:body,paint:(_x,_y,z)=>mix(brown,tan,(z-.14)*5)},patch(body,(_x,y)=>y-.13,deep,.03),
   {form:tail,paint:0x73503f,cell:.045},patch(tail,(x,_,z)=>Math.max(.035*Math.min(Math.abs(Math.sin((x+z)*19)),Math.abs(Math.sin((x-z)*19)))-.006,z+.4),0x452b22),
   ...apron(body,0x4d7ea6,0xf0b653,.24),pocket(body,0,.4,.2,.1,0x3c678b),
   ...((ruler:Field)=>[{form:ruler,paint:0xffd978,cell:.022},patch(ruler,(x,y)=>Math.max(.004-.012*Math.sin(y*150),.1-x-.21),0x8b6a35,.006,.022)])(block(-.1,.56,.415,.034,.15,.022,.012,-.12))],
  arm(s){return sleeve(s,brown,0xe9d9bb,deep,.112).pieces},
  shine:[{form:both(ball(.17,.83,.29,.034,.034,.02)),paint:0xffd36a,cell:.02}],eye:{x:.215,y:.035,z:.43,r:.07}}
 },
 hedgehog(){
  const face=0xf8e2c2,shell=0x7b5a4b
  const head=melt(.12,ball(0,0,0,.5,.45,.45),both(ball(.32,-.13,.12,.2,.17,.24)),limb([[0,-.1,.32],[0,-.085,.54]],[.16,.062]),both(ball(.4,.24,.1,.1,.1,.06)))
  const body=trunk({wide:.35,tall:.35,deep:.29,leg:.115,foot:[.12,.075,.17]})
  const dress=melt(.1,grow(body,.03),ball(0,.34,0,.42,.2,.36))
  // Quills start behind a scalloped brow and run down the back.
  const quilled:Field=(x,y,z)=>z-.16-.55*(y-.1)*(y>.1?-.5:.35)+.03*Math.cos(x*22)
  return {quills:true,head:[
   {form:head,paint:face},cloth(head,quilled,shell,.03),patch(head,both(ball(.405,.25,.17,.055,.055,.08)),0xeba596,.012),
   cheeks(head,.36,-.13,.4),smile(-.185,.44,.06),brow(.2,.16,.42,.14,0x5b4238,.06),
   // One daisy over the ear.
   ...[0,1,2,3,4,5].map(i=>({form:ball(-.36+.062*Math.cos(i*1.047),.33+.062*Math.sin(i*1.047),.31,.042,.042,.024),paint:white,cell:.024})),{form:ball(-.36,.33,.33,.036),paint:0xffc63f,cell:.022}
  ],headShine:[nose(0,-.07,.585,.05,.042),{form:both(hoop(.2,.01,.475,.115,.014,1,Math.PI/2)),paint:0xe0a83c,cell:.016},{form:limb([[-.085,.02,.485],[0,.04,.5],[.085,.02,.485]],[.011,.011,.011]),paint:0xe0a83c,cell:.018}],
  body:[{form:body,paint:face},   // A flared dress with a pale hem.
   {form:dress,within:(_x,y)=>Math.max(.24-y,y-1),lip:.06,paint:(_,y)=>mix(0xd9628a,0xe98aa5,(y-.3)*2),cell:.048},cloth(dress,(_x,y)=>Math.abs(y-.268)-.03,cream,.01),
   // The quilled back shows through the open back of the dress.
   cloth(dress,(x,y,z)=>Math.max(z+.12,ball(0,.68,-.3,.24,.27,.3)(x,y,z)),shell,.012),
   {form:hoop(0,.925,.0,.22,.05,.9),paint:cream,cell:.04},
   // The tape measure hangs round her neck, ticks and all.
   ...[-1,1].flatMap(s=>{const tape:Field=(x,y,z)=>Math.max(Math.abs(Math.abs(x)-.17-.05*(y-.6))-.03,s*-x,(s>0?.42:.52)-y,-z);return [cloth(dress,tape,0xffd24d,.02,.034),cloth(dress,(x,y,z)=>Math.max(tape(x,y,z),Math.abs(Math.sin(y*52))*.02-.005,.17-Math.abs(x)-.0),0x9a5b2c,.0225,.026)]})],
  arm(s){const {pieces}=sleeve(s,face,0xe98aa5,face,.092,.3);if(s<0)pieces.push({form:ball(-.13,-.24,.12,.075,.06,.07),paint:0xd8433f,cell:.03},...[[-.16,-.2,.15],[-.11,-.19,.13],[-.15,-.19,.09]].map(([x,y,z],i)=>({form:ball(x!,y!+.02,z!,.018),paint:[0xfff3cf,0x72c7d8,0xffc63f][i]!,cell:.014})));return pieces},
  eye:{x:.2,y:.01,z:.415,r:.066}}
 },
 squirrel(){
  const red=0xd4793a,deep=0xa9552a,pale=0xfff0d6
  // Both cheeks are packed with acorns.
  const head=melt(.11,ball(0,.03,0,.47,.44,.42),both(ball(.32,-.17,.17,.235,.2,.22)),ball(0,-.1,.35,.15,.11,.13),both(limb([[.27,.34,-.04],[.35,.56,-.05],[.38,.71,-.07]],[.12,.085,.018])))
  const body=trunk({wide:.33,tall:.36,deep:.28,leg:.12,foot:[.12,.075,.2]})
  const tail=curl([[0,.24,-.2],[.02,.2,-.5],[.04,.5,-.76],[.05,.92,-.66],[.06,1.26,-.72],[.07,1.42,-1.0],[.07,1.2,-1.18],[.06,1.08,-1.04]],[.09,.17,.25,.24,.25,.21,.14,.06],3)
  return {head:[
   {form:head,paint:(_,y,z)=>y>.6?deep:mix(red,deep,-z*1.4)},
   patch(head,melt(.08,both(ball(.23,-.21,.4,.21,.15,.3)),ball(0,-.17,.45,.15,.12,.2)),pale,.013),
   patch(head,both(ball(.33,.46,.04,.055,.13,.09,-.25)),0xf3b79a,.012),cheeks(head,.42,-.1,.36,0xf08d72),
   smile(-.165,.475,.05),brow(.2,.215,.4,.18,deep,.055),
   {form:block(0,-.225,.468,.035,.036,.014,.01),paint:white,cell:.018},
   // An acorn cup for a cap, stalk and all.
   {form:trim(ball(0,.4,-.01,.33,.2,.31),(_x,y)=>.385-y,.05),paint:(x,y,z)=>mix(0x7a4d2c,0xa9764a,.5+.6*Math.sin(Math.atan2(z,x)*16+y*60)*Math.sin(y*60)),cell:.032},
   {form:limb([[0,.57,-.01],[.03,.69,-.02]],[.035,.028]),paint:0x5f3a22,cell:.028}
  ],headShine:[nose(0,-.055,.475,.045,.035)],
  body:[{form:body,paint:(_x,y,z)=>mix(red,pale,Math.min((z-.11)*7,(y-.2)*8))},
   {form:tail,paint:(_x,y,z)=>mix(deep,red,.4+y*.5-z*.2),cell:.07},patch(tail,x=>Math.abs(x-.05)-.085,0xf7cf98,.014,.07),
   cloth(body,(x,y,z)=>Math.max(.42+.05*Math.max(0,z)-y,y-.98,z>0?.13-Math.abs(x)+.1*(.9-y):-1),0x3f8d6c,.034),
   cloth(body,both(block(.235,.56,.25,.07,.045,.2,.02)),0x2f7156,.048,.034)],
  shine:[{form:both(ball(.155,.72,.29,.026,.026,.02)),paint:0xffd36a,cell:.018}],
  arm(s){const {pieces}=sleeve(s,red,undefined,deep,.095,.3);if(s>0)pieces.push({form:melt(.02,ball(.08,-.3,.24,.082,.1,.082),ball(.08,-.4,.24,.02,.03,.02)),paint:0xd99a4e,cell:.03},{form:trim(ball(.08,-.27,.24,.1,.085,.1),(_x,y)=>-.262-y,.02),paint:0x7a4d2c,cell:.028},{form:limb([[.08,-.2,.24],[.09,-.15,.24]],[.018,.014]),paint:0x5f3a22,cell:.018});return pieces},
  eye:{x:.195,y:.03,z:.39,r:.076}}
 },
 mole(){
  const dusk=0x5d5466,soft=0x7a7086,pink=0xf2a7a0
  const head=melt(.13,ball(0,.02,-.02,.5,.47,.45),both(ball(.27,-.17,.12,.24,.19,.25)),limb([[0,-.08,.3],[0,-.055,.57]],[.2,.1]))
  const body=trunk({wide:.42,tall:.37,deep:.35,leg:.14,foot:[.145,.08,.2]})
  const straps:Field=(x,y)=>Math.max(Math.abs(Math.abs(x)-.17)-.042,.55-y)
  return {head:[
   {form:head,paint:(_,y,z)=>mix(dusk,soft,(z-.05)*2.2-y)},
   patch(head,melt(.05,both(ball(.13,-.2,.42,.15,.095,.22)),ball(0,-.14,.5,.12,.09,.16)),0xb9adc0,.012),
   cheeks(head,.36,-.15,.36,0xd98a96),smile(-.2,.475,.075,0x3a2b33),
   {form:melt(.04,ball(0,-.03,.655,.1,.078,.07)),paint:pink,cell:.028},{form:both(ball(.036,-.045,.717,.014,.017,.012)),paint:0xa9605f,cell:.012},
   // Goggles pushed up on the brow, strap right round the head.
   cloth(head,(_x,y,z)=>Math.abs(y-.255-.14*z)-.042,0x4a332a,.022)
  ],headShine:[{form:both(hoop(.155,.33,.375,.118,.032,1,1.18)),paint:0xd9a045,cell:.026},{form:both(ball(.155,.328,.372,.11,.105,.05,0,-.39)),paint:(x,y)=>y>.355&&Math.abs(Math.abs(x)-.13)<.035?0xe9ffff:0x67c3cc,cell:.028},{form:limb([[-.05,.335,.4],[.05,.335,.4]],[.022,.022]),paint:0xd9a045,cell:.022}],
  body:[{form:body,paint:(_x,_y,z)=>mix(dusk,soft,z*2)},patch(body,(_x,y)=>y-.14,pink,.03),
   cloth(body,(x,y,z)=>Math.max(.17-y,y-.62-.17*T.MathUtils.smoothstep(z,-.02,.16)*T.MathUtils.smoothstep(.33-Math.abs(x),0,.1)),0xe28a3d,.036),cloth(body,straps,0xc9722c,.044),
   pocket(body,0,.63,.13,.085,0xf3a95b),cloth(body,both(block(.21,.31,.3,.065,.055,.3,.02,.1)),0xf3a95b,.046,.034),
   {form:limb([[-.05,.68,.42],[-.055,.84,.41]],[.02,.02]),paint:0xd9524a,cell:.02}],
  shine:[{form:both(ball(.205,.76,.385,.036,.036,.022)),paint:0xffd36a,cell:.02},{form:limb([[-.055,.84,.41],[-.057,.92,.405]],[.01,.01]),paint:0xd3dde2,cell:.014}],
  // Broad digging hands with three stubby claws.
  arm(s){const {arm}=sleeve(s,dusk,undefined,pink,.105),hand=melt(.03,ball(s*.085,-.38,.1,.125,.1,.085),...[-1,0,1].map(k=>limb([[s*.085+k*.066,-.42,.14],[s*.085+k*.078,-.475,.18]],[.036,.024])))
   return [{form:arm,paint:dusk,cell:.045},{form:hand,paint:pink,cell:.032}]},
  armShine:s=>s>0?[{form:carveOut(melt(.02,limb([[.1,-.5,.2],[.1,-.18,.27]],[.022,.026]),ball(.1,-.12,.283,.075,.075,.03)),block(.1,-.06,.29,.032,.06,.08,.01),.01),paint:0xc3d0d8,cell:.022}]:[],
  eye:{x:.205,y:.05,z:.415,r:.052}}
 },
 gull(coat=0x307b78){
  const grey=0xa9bccb
  const head=melt(.1,ball(0,.02,0,.45,.44,.42),both(ball(.22,-.13,.14,.22,.18,.22)))
  const body=melt(.1,trunk({wide:.36,tall:.38,deep:.32,leg:.075,foot:[.02,.02,.02]}),limb([[0,.38,-.24],[0,.42,-.52]],[.16,.05]))
  const legs=both(melt(.03,limb([[.15,.26,.02],[.16,.05,.03]],[.04,.036]),...[-1,0,1].map(k=>limb([[.16,.035,.03],[.16+k*.075,.026,.2]],[.04,.03]))))
  return {head:[{form:head,paint:white},cheeks(head,.33,-.12,.36,0xf6bfa8),
   {form:melt(.03,limb([[0,-.05,.36],[0,-.05,.53],[0,-.095,.615]],[.1,.068,.028]),limb([[0,-.12,.36],[0,-.13,.5]],[.07,.03])),paint:(_x,y,z)=>y<-.1&&z>.48&&z<.58?0xe5604a:0xf7b23e,cell:.03},
   // A sailor's round cap with a ribbon in the shop's colour.
   {form:melt(.03,trim(ball(0,.4,-.03,.36,.16,.34),(_x,y)=>.4-y,.03),ball(0,.42,-.03,.345,.05,.325)),paint:white,cell:.045},{form:hoop(0,.37,-.02,.335,.034,.94),paint:coat,cell:.036},
   {form:both(limb([[.02,.37,-.34],[.07,.25,-.42],[.05,.12,-.43]],[.03,.026,.02])),paint:coat,cell:.03}],
  body:[{form:body,paint:white},patch(body,(_x,_y,z)=>z+.38,grey),{form:legs,paint:0xf09a3c,cell:.032},
   cloth(body,(x,y,z)=>Math.max(.72+(z>0?-.17+.75*Math.abs(x):.02)-y,y-1.02),coat,.032),{form:melt(.03,ball(0,.66,.34,.05,.045,.04),both(limb([[.02,.63,.35],[.07,.52,.37]],[.028,.018]))),paint:coat,cell:.026}],
  arm(s){const wing=melt(.04,limb([[0,.02,0],[s*.1,-.2,0],[s*.09,-.4,-.05]],[.09,.11,.035]),limb([[s*.06,-.2,-.05],[s*.05,-.34,-.13]],[.08,.03]))
   return [{form:wing,paint:(_,y)=>mix(0xc4d2dc,grey,-y*3),cell:.042},patch(wing,(_x,y)=>y+.33,0x3c4650,.012,.034)]},eye:{x:.19,y:.05,z:.385,r:.06}}
 },
 redpanda(){
  const rust=0xc4562f,dark=0x3a2624,snow=0xfff4e6,navy=0x2f4f8f
  const head=melt(.12,ball(0,.01,0,.53,.45,.45),both(ball(.36,-.13,.08,.21,.17,.24)),ball(0,-.13,.36,.16,.12,.14),both(melt(.05,ball(.36,.4,-.03,.16,.16,.08,-.3),ball(.44,.52,-.04,.05,.06,.04))))
  const body=trunk({wide:.34,tall:.36,deep:.29,leg:.125,foot:[.13,.085,.19]})
  const tail=curl([[0,.3,-.25],[-.25,.2,-.48],[-.52,.32,-.5],[-.66,.6,-.42],[-.64,.88,-.34]],[.1,.16,.18,.17,.08])
  return {head:[{form:head,paint:(_,y)=>mix(rust,0xdb7440,y*1.4)},
   patch(head,melt(.06,both(ball(.13,-.19,.44,.13,.1,.25)),ball(0,-.13,.48,.09,.08,.2)),snow,.014),patch(head,both(ball(.43,-.1,.27,.12,.13,.24,.4)),snow,.014),
   patch(head,both(ball(.2,.17,.4,.06,.042,.2)),snow,.014),patch(head,both(ball(.265,-.15,.4,.05,.14,.3,.35)),0x7a3320,.02),
   patch(head,both(ball(.375,.42,.05,.115,.12,.1,-.3)),snow,.012),patch(head,both(ball(.37,.4,.06,.06,.065,.1,-.3)),dark,.02),smile(-.21,.49),
   // A bandsman's cap, worn straight.
   {form:melt(.03,block(0,.47,-.02,.25,.09,.23,.06),ball(0,.56,-.02,.29,.07,.27)),paint:navy,cell:.042},{form:hoop(0,.405,-.02,.265,.036,.93),paint:0xe9c25a,cell:.034},
   {form:ball(0,.36,.25,.235,.03,.16,0,.22),paint:ink,cell:.034}],
  headShine:[nose(0,-.075,.49,.055,.038),{form:ball(0,.49,.225,.05,.05,.022),paint:0xffd36a,cell:.02}],
  body:[{form:body,paint:dark},{form:tail,paint:rust,cell:.055},patch(tail,(x,y)=>.05*Math.sin(Math.atan2(y-.5,x+.25)*6),0xf3bb85),
   cloth(body,(_x,y)=>Math.max(.42-y,y-1),navy,.035),cloth(body,(_x,y)=>Math.max(.17-y,y-.44),snow,.034),
   cloth(body,(_x,y)=>Math.abs(y-.43)-.032,0xe9c25a,.048),
   ...[.55,.66,.77].map(y=>cloth(body,(x,py,z)=>Math.max(Math.abs(py-y)-.016,Math.abs(x)-.16,-z),0xe9c25a,.046,.04)),
   {form:both(ball(.33,.9,0,.13,.045,.13,-.25)),paint:0xe9c25a,cell:.036}],
  shine:[{form:(x,y,z)=>Math.min(...[.55,.66,.77].map(v=>Math.min(Math.hypot(x-.16,y-v,z-.29),Math.hypot(x+.16,y-v,z-.29))))-.03,paint:0xffd36a,cell:.02}],
  arm(s){const {arm,pieces}=sleeve(s,snow,undefined,snow);pieces.push(cloth(arm,(_x,y)=>-.27-y,navy,.024),cloth(arm,(_x,y)=>Math.abs(y+.27)-.022,0xe9c25a,.034,.036));return pieces},eye:{x:.21,y:.02,z:.43,r:.074}}
 },
 penguin(){
  const slate=0x34476b,coat=0xd9473f
  const head=melt(.1,ball(0,.02,0,.47,.45,.43),both(ball(.25,-.13,.13,.21,.18,.22)))
  const body=trunk({wide:.4,tall:.39,deep:.34,leg:.1,foot:[.14,.06,.2]})
  return {head:[{form:head,paint:slate},patch(head,melt(.06,both(ball(.18,.0,.42,.19,.21,.3)),ball(0,-.17,.42,.24,.14,.3)),white,.013),cheeks(head,.3,-.13,.42),
   {form:limb([[0,-.075,.38],[0,-.095,.53]],[.085,.026]),paint:0xf5a93b,cell:.03},{form:limb([[0,.44,-.02],[.03,.55,-.06],[.09,.58,-.1]],[.05,.035,.012]),paint:slate,cell:.03}],
  headShine:[],body:[{form:body,paint:slate},patch(body,ball(0,.55,.4,.29,.42,.36),white),patch(body,(_x,y)=>y-.115,0xf09a3c,.036),
   cloth(body,(x,y,z)=>Math.max(.46-y,y-1,z>0?.07-Math.abs(x)+.2*(.86-y):-1),coat,.035),
   {form:both(ball(.075,.93,.29,.075,.05,.04,.3)),paint:0xffcf5c,cell:.026},{form:ball(0,.93,.31,.03),paint:0xe0a83c,cell:.022}],
  arm(s){const wing=limb([[0,.02,0],[s*.1,-.2,.0],[s*.13,-.4,.02]],[.085,.095,.035]);return [{form:wing,paint:slate,cell:.042},cloth(wing,block(s*.02,-.02,0,.4,.14,.4,.03),coat,.026)]},eye:{x:.185,y:.05,z:.4,r:.062}}
 }
}
type Kit={head:T.BufferGeometry,body:T.BufferGeometry,arms:T.BufferGeometry[],shine?:T.BufferGeometry,headShine?:T.BufferGeometry,armShine:(T.BufferGeometry|undefined)[],plan:Plan}
type Job={plan:Plan,lists:Piece[][],done:Skin[][],kit?:Kit}
const jobs=new Map<string,Job>()
const named=(animal:Animal|LateAnimal,coat?:number)=>animal+(coat??'')
// Sculpted once and shared by every copy of that animal. `sculptAhead` does one
// piece per call, so a keeper coming into view never holds up a frame.
export const joinCrew=(more:Record<LateAnimal,(coat?:number)=>Plan>)=>{Object.assign(plans,more)}
export function sculptAhead(animal:Animal|LateAnimal,coat?:number){
 let job=jobs.get(named(animal,coat))
 if(!job){
  const plan=plans[animal]!(coat),lists=[plan.head,plan.body,plan.arm(-1),plan.arm(1),plan.shine??[],plan.headShine??[],plan.armShine?.(-1)??[],plan.armShine?.(1)??[]]
  jobs.set(named(animal,coat),job={plan,lists,done:lists.map(()=>[])});return false
 }
 if(job.kit)return true
 const at=job.lists.findIndex((list,i)=>job.done[i]!.length<list.length)
 if(at>=0){job.done[at]!.push(sculptPiece(job.lists[at]![job.done[at]!.length]!));return false}
 const [head,body,left,right,shine,headShine,leftShine,rightShine]=job.done.map(d=>d.length?assemble(d):undefined)
 job.kit={plan:job.plan,head:head!,body:body!,arms:[left!,right!],shine,headShine,armShine:[leftShine,rightShine]};job.done=[];job.lists=[]
 return true
}
function kit(animal:Animal|LateAnimal,coat?:number){while(!sculptAhead(animal,coat));return jobs.get(named(animal,coat))!.kit!}
const mesh=(parent:T.Object3D,g:T.BufferGeometry|undefined,m:T.Material)=>{if(!g)return;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
let pupil:T.BufferGeometry|undefined,quillGeometry:T.BufferGeometry|undefined
const quillPaint=new T.MeshStandardMaterial({name:'Crew quills',vertexColors:true,roughness:.8})
function quill(){
 const g=new T.ConeGeometry(.05,.19,6,1).translate(0,.065,0),p=g.getAttribute('position'),c=new Float32Array(p.count*3),shade=new T.Color()
 for(let i=0;i<p.count;i++)shade.setHex(p.getY(i)>.1?0xf3dcb8:0x6b4c40).toArray(c,i*3)
 g.setAttribute('color',new T.BufferAttribute(c,3));return g
}
function quills(parent:T.Object3D,x:number,y:number,z:number,r:readonly [number,number,number],count:number,keep:(x:number,y:number,z:number)=>boolean){
 const slot=new T.Object3D(),up=new T.Vector3(0,1,0),n=new T.Vector3(),spots:T.Matrix4[]=[]
 for(let i=0;i<count;i++){
  const v=1-2*(i+.5)/count,q=Math.sqrt(1-v*v),a=i*2.39996
  n.set(q*Math.cos(a),v,q*Math.sin(a));if(!keep(n.x,n.y,n.z))continue
  slot.position.set(x+n.x*r[0],y+n.y*r[1],z+n.z*r[2])
  // They lie back and down a little, as when calm.
  slot.quaternion.setFromUnitVectors(up,n.add(new T.Vector3(0,-.25,-.45)).normalize());slot.updateMatrix();spots.push(slot.matrix.clone())
 }
 const many=new T.InstancedMesh(quillGeometry??=quill(),quillPaint,spots.length)
 spots.forEach((m,i)=>many.setMatrixAt(i,m));many.castShadow=true;parent.add(many)
}
export type CrewFigure=ReturnType<typeof animalFigure>
export function animalFigure(parent:T.Object3D,animal:Animal|LateAnimal,coat?:number){
 const k=kit(animal,coat),model=group(parent),body=group(model),head=group(body,0,1.26,0),eyes=group(head)
 model.name='animal-'+animal
 mesh(body,k.body,fur);mesh(body,k.shine,gloss);mesh(head,k.head,fur);mesh(head,k.headShine,gloss)
 const {x,y,z,r}=k.plan.eye
 eyes.position.y=y
 pupil??=sculpt([{form:ball(0,0,0,.86,1,.5),paint:ink,cell:.24},{form:ball(-.24,.36,.42,.27,.27,.12),paint:0xffffff,cell:.1},{form:ball(.26,-.34,.43,.13,.13,.08),paint:0xcfd8ea,cell:.07}])
 for(const s of [-1,1]){const eye=mesh(eyes,pupil,gloss)!;eye.castShadow=false;eye.position.set(s*x,0,z);eye.rotation.y=s*.42;eye.scale.setScalar(r)}
 if(k.plan.quills){
  quills(head,0,.03,-.04,[.545,.515,.485],210,(_,v,w)=>w<.2-.35*Math.max(0,-v)&&!(v>.05&&w>.12+.2*v)&&v>-.75)
  quills(body,0,.66,-.02,[.33,.33,.33],150,(u,v,w)=>w<-.45&&Math.abs(v)<.72&&Math.abs(u)<.6)
 }
 const arms=[-1,1].map((s,i)=>{const arm=group(body,s*shoulder[0],shoulder[1],shoulder[2]);mesh(arm,k.arms[i],fur);mesh(arm,k.armShine[i],gloss);arm.rotation.z=s*.16;return arm})
 return {model,head,eyes,arms}
}
