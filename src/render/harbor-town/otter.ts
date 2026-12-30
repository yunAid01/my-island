import {ball,both,limb,melt} from '../parts/soft-form.ts'
import {brow,cheeks,cloth,mix,nose,patch,pocket,sleeve,smile,trunk,type Plan} from '../people/animal-crew.ts'

// 해달이: a sea otter in a keeper's vest, with a scallop pinned to the chest.
export function otter():Plan{
 const fur=0x8a5f45,deep=0x6b4735,cream=0xf6e3c8,vest=0x2f86b0
 const head=melt(.13,ball(0,.02,0,.52,.44,.44),both(ball(.27,-.14,.14,.25,.19,.24)),ball(0,-.13,.33,.2,.14,.17),both(ball(.42,.27,-.05,.1,.1,.06)))
 const body=melt(.1,trunk({wide:.4,tall:.42,deep:.34,leg:.14,foot:[.16,.08,.23]}),limb([[0,.3,-.28],[0,.16,-.5],[.08,.1,-.78]],[.16,.12,.06]))
 return {head:[
  {form:head,paint:(_x,y,z)=>mix(fur,deep,(y-.12)*1.2-z*.5)},
  patch(head,melt(.08,both(ball(.2,-.1,.38,.24,.21,.3)),ball(0,.08,.42,.2,.17,.2)),cream,.013),
  patch(head,both(ball(.43,.28,.02,.05,.055,.06)),0xd9a98c,.012),
  cheeks(head,.37,-.16,.33),smile(-.24,.47,.075),brow(.2,.23,.41,-.1,deep,.06),
  patch(head,both((x,y,z)=>Math.min(...[[.13,-.13],[.19,-.17],[.2,-.1]].map(([a,b])=>Math.hypot(x-a!,y-b!)))-.014+(z<.3?1:0)),deep,.018,.026)
 ],headShine:[nose(0,-.07,.515,.085,.058)],
 body:[{form:body,paint:(_x,y,z)=>mix(fur,cream,(z-.16)*5)},
  cloth(body,(x,y,z)=>Math.max(.34-y,y-.9,z>0?.075-Math.abs(x)+.3*Math.max(0,y-.66):-1),vest,.04),
  cloth(body,(x,y,z)=>Math.max(Math.abs(y-.37)-.028,z>0?.09-Math.abs(x):-1),0xfff3d8,.05),
  pocket(body,.22,.52,.085,.06,0x5fb0d0),
  {form:both(melt(.02,ball(.075,.93,.31,.075,.05,.04,.3))),paint:0xf0a03c,cell:.026},{form:ball(0,.93,.335,.032,.034,.03),paint:0xc97a22,cell:.022}],
 shine:[{form:melt(.015,...[-2,-1,0,1,2].map(i=>limb([[-.22,.66,.36],[-.22+i*.032,.735-Math.abs(i)*.008,.355]],[.014,.02]))),paint:0xffe3b0,cell:.018}],
 arm(s){return sleeve(s,vest,0xfff3d8,fur,.108,.34).pieces},
 eye:{x:.2,y:.035,z:.425,r:.066}}
}
