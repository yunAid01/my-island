import {ball,both,limb,melt} from '../../soft-form.ts'
import {mix} from '../../soft-parts.ts'
import {eyes,fourLegs,lining,turned,type Bone,type P3,type Part,type Plan} from '../plan.ts'

const toes=(x:number,z:number,r:number,n:number,paint:number,cell:number):Part[]=>[1,-1].flatMap(s=>Array.from({length:n},(_,i)=>{const a=(i-(n-1)/2)*.62;return {form:ball(s*x+Math.sin(a)*r,.075,z+Math.cos(a)*r,.055,.07,.04),paint,cell,bind:'foot',plain:1 as const,near:true}}))
/** Two domes on the brow, a trunk of four joints, ears that fan. */
export function elephant():Plan{
 const hide=0x9d9494,dark=0x847b7d,pink=0xd9a59a,nail=0xe9dcc6
 const nose:P3[]=[[0,2.02,1.86],[0,1.55,2.1],[0,1.05,2.15],[0,.62,2.12],[0,.3,2.2]]
 const body=melt(.3,ball(0,1.66,.42,.62,.7,.72),ball(0,1.68,-.3,.7,.74,.85),ball(0,1.66,-.78,.58,.64,.5),ball(0,1.95,.98,.44,.5,.45),
  both(limb([[.36,1.5,.55],[.38,.85,.55],[.38,.2,.55]],[.33,.245,.225])),both(limb([[.36,1.45,-.72],[.38,.8,-.66],[.38,.2,-.72]],[.36,.25,.225])))
 const head=melt(.16,ball(0,2.22,1.42,.46,.52,.46),both(ball(.17,2.58,1.34,.24,.2,.26)),both(ball(.27,1.95,1.56,.2,.24,.24)),ball(0,1.74,1.62,.16,.13,.24))
 const trunk=limb(nose,[.24,.185,.145,.115,.095])
 const rig=fourLegs({hips:[0,1.7,-.65],chest:[0,1.75,.5],r:.68,neck:[[0,1.95,.88]],neckR:.5,head:[0,2.1,1.2],nose:[0,2.1,1.7],headR:.5,ear:[.42,2.15,1.28],earTip:[.9,2.05,.95],eye:[0,2.2,1.72],
  tail:[[0,1.98,-1.22],[0,1.5,-1.36],[0,1.0,-1.38]],tailR:.06,front:{hip:[.36,1.6,.55],knee:[.38,.85,.55],foot:[.38,.2,.55]},hind:{hip:[.36,1.55,-.7],knee:[.38,.78,-.66],foot:[.38,.2,-.72]},legR:.24},[.22,.72,0,.5])
 nose.slice(0,-1).forEach((at,i)=>rig.bones.push({name:'trunk'+i,parent:i?'trunk'+(i-1):'head',at,to:nose[i+1]!,r:.18-.025*i} satisfies Bone))
 const flap=(s:number,g:number):Part['form']=>turned(melt(.14,ball(s*.74,2.2,1.3,.38-g,.42-g,.075-g*.4),ball(s*.7,1.88,1.3,.25-g,.32-g,.07-g*.4)),s*.4,1.3,s*.6)
 return {kind:'elephant',cell:.115,middle:[0,1.48,.4],half:1.9,...rig,mouth:[0,.24,2.24],room:[.82,1.7],gait:{stride:1.9,duty:.72,lift:.13,pace:.75,bob:.03},fuzz:.12,
  parts:[{form:melt(.12,body,head,trunk),paint:(_x,y,z)=>mix(mix(hide,dark,(.9-y)*.8),pink,z>1.85?(z-2.0)*1.5*(y<1.4?1:0)+.12:0)},
   ...[1,-1].flatMap(s=>[{form:flap(s,0),paint:hide,cell:.05,bind:'ear'},lining(flap(s,0),turned(ball(s*.74,2.12,1.3,.27,.36,.4),s*.4,1.3,s*.6),pink,.062,0),
    {form:limb([[s*.23,1.82,1.72],[s*.27,1.62,1.98],[s*.27,1.62,2.2]],[.062,.05,.02]),paint:0xfbf1da,cell:.045,bind:'head',plain:1 as const}]),
   {form:limb([[0,1.96,-1.2],[0,1.5,-1.36],[0,1.08,-1.38]],[.07,.045,.035]),paint:hide,cell:.055,bind:'tail'},{form:ball(0,.95,-1.38,.06,.16,.06),paint:0x54494a,cell:.05,bind:'tail',plain:1},
   ...toes(.38,.55,.205,3,nail,.04),...toes(.38,-.72,.205,3,nail,.04),...eyes(.345,2.24,1.74,.062,.72)],
  coat:`float a=haze(p*vec3(5.,24.,9.)+haze(p*7.)*2.),b=haze(p*vec3(11.,11.,30.)+haze(p*9.)*2.),ring=smoothstep(1.86,2.,p.z)*smoothstep(2.1,1.9,p.y);c*=.9+.2*haze(p*2.3);
   c*=1.-.1*smoothstep(.55,.85,a)-.07*smoothstep(.55,.88,b);c*=1.-.17*ring*smoothstep(.55,.95,sin(p.y*46.+haze(p*9.)*2.));c=mix(c,c*vec3(1.1,.95,.8),smoothstep(.7,.05,p.y)*.6);`}
}
/** A square mouth close to the grass, two horns, armour folds at the shoulder. */
export function rhino():Plan{
 const hide=0xa59c94,dark=0x877d77,horn=0x6d5b4c
 const body=melt(.2,ball(0,1.05,.32,.47,.52,.52),ball(0,1.02,-.25,.52,.53,.65),ball(0,1.05,-.62,.45,.49,.4),ball(0,1.42,.52,.27,.24,.34),
  both(limb([[.26,.92,.45],[.28,.5,.45],[.28,.15,.46]],[.27,.175,.16])),both(limb([[.26,.95,-.58],[.29,.52,-.52],[.29,.15,-.56]],[.31,.19,.16])))
 const head=melt(.12,limb([[0,1.2,.78],[0,1.05,1.1],[0,.86,1.42]],[.36,.29,.23]),ball(0,.76,1.62,.235,.17,.18),ball(0,.92,1.36,.24,.22,.26))
 const rig=fourLegs({hips:[0,1.08,-.52],chest:[0,1.1,.36],r:.5,neck:[[0,1.2,.72]],neckR:.34,head:[0,1.08,1.05],nose:[0,.8,1.6],headR:.26,ear:[.2,1.32,1.06],earTip:[.26,1.52,1.04],eye:[0,1.05,1.4],
  tail:[[0,1.32,-.98],[0,1.05,-1.08],[0,.8,-1.09]],front:{hip:[.27,.98,.45],knee:[.28,.5,.45],foot:[.28,.15,.46]},hind:{hip:[.27,1.0,-.56],knee:[.29,.5,-.52],foot:[.29,.15,-.56]},legR:.17},[.22,.72,0,.5])
 return {kind:'rhino',cell:.085,middle:[0,.85,.28],half:1.45,...rig,mouth:[0,.62,1.72],room:[.62,1.3],gait:{stride:1.3,duty:.68,lift:.1,pace:.75,run:3.6,bob:.02},fuzz:.12,
  parts:[{form:melt(.1,body,head),paint:(_x,y)=>mix(hide,dark,(.6-y)*1.1)},
   {form:limb([[0,.93,1.66],[0,1.12,1.79],[0,1.36,1.83]],[.115,.075,.032]),paint:(_x,y)=>mix(horn,0xcfbda2,(y-1)*2.2),cell:.045,bind:'head',plain:1},{form:limb([[0,1.08,1.45],[0,1.25,1.5]],[.09,.034]),paint:horn,cell:.045,bind:'head',plain:1},
   ...[1,-1].flatMap(s=>[{form:ball(s*.23,1.43,1.03,.07,.13,.05,-s*.3),paint:hide,cell:.034,bind:'ear'},lining(ball(s*.23,1.43,1.03,.07,.13,.05,-s*.3),ball(s*.232,1.435,1.08,.042,.095,.08,-s*.3),0xc99c90,.03,1.03),{form:ball(s*.105,.8,1.775,.026,.034,.018),paint:0x4e4341,cell:.02,bind:'head',plain:1 as const,near:true}]),
   {form:limb([[0,1.3,-.96],[0,1.05,-1.08],[0,.86,-1.09]],[.05,.035,.03]),paint:hide,cell:.045,bind:'tail'},{form:ball(0,.78,-1.09,.04,.1,.04),paint:0x54494a,cell:.04,bind:'tail',plain:1},
   ...toes(.28,.47,.14,3,0xdccdb8,.038),...toes(.29,-.55,.14,3,0xdccdb8,.038),...eyes(.218,1.07,1.4,.043,.85)],
  coat:`c*=.88+.22*haze(p*3.);float a=haze(p*vec3(6.,26.,9.)+haze(p*8.)*2.);c*=1.-.09*smoothstep(.55,.85,a);float fold=min(abs(p.z-.1-.12*sin(p.y*4.)),abs(p.z+.52+.1*sin(p.y*3.)));
   c*=1.-.28*smoothstep(.03,.0,fold)*smoothstep(.55,.75,p.y);c=mix(c,vec3(.5,.38,.27),smoothstep(.45,.0,p.y)*.35);`}
}
