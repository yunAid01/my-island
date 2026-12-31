import {ball,block,both,limb,melt} from '../parts/soft-form.ts'
import {brow,cheeks,cloth,mix,patch,smile,trunk,sleeve,type Plan} from '../people/animal-crew.ts'

// 탕이: a capybara who has never once hurried. Indigo happi coat, a folded towel
// on the head; off duty (coat 1) the coat stays on its hook.
export function capybaraPlan(offDuty?:number):Plan{
 const fur=0xb98755,deep=0x8a6040,pale=0xdcb485,coat=0x34507f,band=0xfff3d8
 // A long blunt muzzle, ears set high and far back.
 const head=melt(.12,ball(0,.05,-.08,.43,.38,.42),block(0,-.09,.3,.27,.235,.3,.13),both(ball(.27,-.15,.1,.19,.17,.24)),both(ball(.33,.38,-.14,.075,.08,.055)))
 const body=trunk({wide:.42,tall:.4,deep:.36,leg:.14,foot:[.15,.08,.21]})
 return {head:[
  {form:head,paint:(_x,y,z)=>mix(fur,deep,(y-.25)*1.3-z*.35)},
  patch(head,melt(.05,ball(0,.03,.6,.17,.085,.14)),deep,.012),
  patch(head,both(ball(.335,.385,-.085,.042,.048,.05)),0xd59a86,.012),
  cheeks(head,.36,-.14,.27),smile(-.2,.6,.07,0x5a392c),brow(.27,.24,.29,.1,deep,.05),
  {form:both(ball(.085,.045,.6,.03,.02,.024)),paint:0x33251f,cell:.018},
  // The little towel, folded twice.
  {form:melt(.02,block(0,.485,-.03,.24,.04,.17,.035),block(0,.545,-.03,.225,.03,.16,.03)),paint:0xffffff,cell:.04},
  {form:block(0,.52,.128,.2,.012,.02,.008),paint:0x6fa8dc,cell:.02}
 ],
 body:[{form:body,paint:(_x,_y,z)=>mix(fur,pale,(z-.14)*5)},...offDuty?[]:[
  cloth(body,(x,y,z)=>Math.max(.26-y,y-.92,z>0?.05-Math.abs(x)+.34*Math.max(0,y-.62):-1),coat,.045),
  cloth(body,(x,y,z)=>Math.max(.26-y,y-.92,z>0?Math.abs(Math.abs(x)-.085-.34*Math.max(0,y-.62))-.035:1),band,.054,.034),
  cloth(body,(_x,y)=>Math.abs(y-.48)-.032,0xc8433a,.064,.036),
  {form:both(melt(.02,ball(.07,.48,.42,.065,.045,.03,.35),limb([[.02,.46,.42],[.06,.36,.41]],[.02,.022]))),paint:0xc8433a,cell:.026}]],
 arm(s){return sleeve(s,offDuty?fur:coat,undefined,fur,.112,.32).pieces},
 eye:{x:.265,y:.13,z:.285,r:.05}}
}
