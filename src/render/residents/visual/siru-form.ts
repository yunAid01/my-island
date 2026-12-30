import {ball,both,curl,limb,melt,type Field,type Piece} from '../../parts/soft-form.ts'
import {mix,nose,patch,smile} from '../../parts/soft-parts.ts'

// 시루, 혜린's shiba: as round as a rice cake. A wide soft head with full cream
// cheeks sits on a pear of a body, with short legs and a tail like a bun.
const honey=0xeb9a4a,deep=0xd67f34,cream=0xfff3de,inner=0xf7b9a2,ink=0x2c2024
export const siruBody:Field=melt(.16,ball(0,.4,0,.405,.345,.37),ball(0,.66,-.005,.3,.24,.27))
const skull=melt(.17,ball(0,.035,0,.53,.475,.46),both(ball(.27,-.16,.1,.27,.215,.26)),ball(0,-.13,.33,.19,.14,.17))
const ears=both(melt(.1,ball(.31,.36,-.03,.185,.19,.095,-.4),ball(.385,.5,-.03,.075,.085,.055,-.3)))
const head=melt(.09,skull,ears)
const tail=curl([[.05,-.1,.05],[.12,.06,-.06],[.27,.17,-.12],[.32,.36,-.12],[.17,.5,-.11],[-.01,.44,-.1],[-.03,.29,-.1],[.09,.24,-.1]],[.08,.125,.145,.15,.14,.12,.1,.07])
const fluff=(x:number,y:number,z:number)=>.5+.5*Math.sin(x*9+y*13)*Math.sin(z*11-y*7)
export const siruForms={
 head:(covered=false):Piece[]=>{const form=covered?skull:head;return [
  {form,paint:(x,y,z)=>mix(mix(honey,deep,Math.max(0,y-.1)*.9),0xf6b468,.25*fluff(x,y,z)+Math.max(0,-y)*.5),cell:.045},
  // Cream runs from the muzzle over both cheeks, up beside the nose and into two brow dots.
  patch(form,melt(.12,both(ball(.3,-.2,.2,.29,.2,.4,.28)),ball(0,-.2,.4,.24,.2,.3)),cream,.012,.036),
  patch(form,both(ball(.185,.2,.42,.062,.045,.12,.35)),cream,.011,.028),
  ...(covered?[]:[patch(form,both(ball(.335,.375,.09,.1,.125,.1,-.4)),inner,.012,.032)]),
  patch(form,both(ball(.35,-.115,.34,.085,.052,.2)),0xffab9c,.034,.034),nose(0,-.055,.515,.058,.042,ink),smile(-.165,.535,.07,0x6e3b2c),
  {form:ball(0,-.2,.506,.044,.046,.034),paint:0xf58a92,cell:.018}
 ]},
 eyes:():Piece[]=>[
  {form:both(ball(.205,0,.398,.078,.095,.052)),paint:ink,cell:.026},
  {form:melt(.001,ball(-.23,.036,.443,.029,.033,.016),ball(.18,.036,.443,.029,.033,.016)),paint:0xffffff,cell:.014},
  {form:melt(.001,ball(-.182,-.042,.442,.014,.015,.011),ball(.228,-.042,.442,.014,.015,.011)),paint:0xffffff,cell:.01}
 ],
 body:():Piece[]=>[
  {form:siruBody,paint:(x,y,z)=>mix(honey,0xf6b468,.3*fluff(x,y,z)),cell:.05},
  patch(siruBody,melt(.1,ball(0,.44,.4,.27,.32,.3),ball(0,.76,.2,.2,.14,.2)),cream,.012)
 ],
 arm:(side:number):Piece[]=>{
  const pads=[-1,0,1].map(i=>ball(side*.041+i*.051,-.362,.101,.044,.046,.049))
  const arm=melt(.027,limb([[0,.03,0],[side*.032,-.158,.023],[side*.042,-.292,.056]],[.1,.096,.082]),
   ball(side*.041,-.32,.079,.099,.083,.1),...pads)
  return [{form:arm,paint:(_,y)=>mix(honey,cream,(-y-.13)*16),cell:.04}]
 },
 foot:():Piece[]=>{
  const foot=melt(.06,ball(0,.085,.045,.125,.085,.165),limb([[0,.1,-.01],[0,.24,-.03]],[.098,.1]))
  return [{form:foot,paint:(_,y)=>mix(cream,honey,(y-.13)*14),cell:.04},
   ...[-1,1].map(s=>({form:limb([[s*.042,.06,.206],[s*.04,.105,.19]],[.008,.007]),paint:0xb87a4e,cell:.016}))]
 },
 tail:():Piece[]=>[
  {form:tail,paint:(x,y,z)=>mix(honey,0xf6b468,.4*fluff(x,y,z)),cell:.042},
  patch(tail,melt(.05,ball(.12,.32,-.1,.17,.17,.3),ball(.02,.36,.05,.12,.16,.14)),cream,.012,.036)
 ]
}
