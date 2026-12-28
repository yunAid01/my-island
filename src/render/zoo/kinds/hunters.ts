import {ball,both,curl,limb,melt,type Field} from '../../soft-form.ts'
import {mix} from '../../soft-parts.ts'
import {eyes,fourLegs,lining,smile,type Part,type Plan} from '../plan.ts'

const paws=(x:number,z:number,r:number,paint:number,claw?:number):Part[]=>[1,-1].flatMap(s=>[-1,0,1].map(i=>({form:ball(s*x+i*r*.56,r*.5,z+r*(i?.78:.92),r*.36,r*.42,r*.42),paint,cell:r*.3,bind:'foot',plain:1 as const,near:true})).concat(claw===undefined?[]:[-1,0,1].map(i=>({form:ball(s*x+i*r*.56,r*.34,z+r*(i?1.14:1.3),r*.1,r*.12,r*.24),paint:claw,cell:r*.14,bind:'foot',plain:1 as const,near:true}))))
function cat(fur:number,pale:number){
 const body=melt(.1,ball(0,.8,.3,.215,.27,.32),ball(0,.77,-.05,.2,.225,.42),ball(0,.8,-.4,.205,.245,.28),limb([[0,.92,.46],[0,1.06,.68]],[.2,.18]),
  both(limb([[.13,.76,.34],[.145,.42,.32],[.145,.11,.35]],[.145,.092,.078])),both(ball(.145,.075,.4,.095,.075,.12)),
  both(limb([[.13,.76,-.4],[.16,.48,-.32],[.16,.3,-.5],[.16,.1,-.45]],[.2,.125,.072,.07])),both(ball(.16,.075,-.41,.092,.075,.12)))
 const head=melt(.07,ball(0,1.14,.82,.23,.215,.205),both(ball(.06,1.055,1.0,.09,.075,.09)),ball(0,1.0,.98,.085,.05,.075),limb([[0,1.17,.93],[0,1.115,1.06]],[.07,.045]))
 const rig=fourLegs({hips:[0,.82,-.38],chest:[0,.82,.3],r:.24,neck:[[0,.94,.46]],neckR:.2,head:[0,1.08,.68],nose:[0,1.06,1.06],headR:.24,ear:[.155,1.3,.78],earTip:[.2,1.4,.76],eye:[0,1.165,.97],
  tail:[[0,.88,-.64],[0,.66,-.86],[0,.46,-1.02],[0,.5,-1.24]],front:{hip:[.14,.78,.34],knee:[.145,.42,.32],foot:[.145,.11,.35]},hind:{hip:[.14,.78,-.38],knee:[.16,.3,-.5],foot:[.16,.1,-.45]},legR:.085})
 const under=(x:number,y:number,z:number)=>Math.max(Math.min(1,Math.max(0,(.64-y)*9))*(Math.abs(x)<.11&&y>.45?1:.35),z>.92&&y<1.12?1:0,z>.88&&y>1.2&&y<1.27&&Math.abs(x)>.05?.5:0,y<.1?.7:0)
 const shared:Part[]=[{form:melt(.07,body,head),paint:(x,y,z)=>mix(fur,pale,under(x,y,z))},
  {form:melt(.02,ball(0,1.118,1.092,.046,.028,.028),ball(0,1.09,1.09,.02,.026,.02)),paint:0xb9675c,cell:.02,bind:'head',plain:2,near:true},
  smile(head,[[0,1.085,0],[.008,1.04,0],[.045,1.018,0],[.085,1.034,0]],.0085,0x5b3a33,.9),
  ...paws(.145,.4,.095,mix(fur,pale,.5)),...paws(.16,-.41,.092,mix(fur,pale,.5)),...eyes(.098,1.178,.985,.04,.38)]
 return {rig,shared,base:{cell:.052,middle:[0,.78,-.06],half:1.24,...rig,mouth:[0,.98,1.08],room:[.32,.95],gait:{stride:1.15,duty:.64,lift:.08,pace:.8,run:3.4,bob:.014}} satisfies Partial<Plan>}
}
const ears=(fur:number,inner:number):Part[]=>[1,-1].flatMap(s=>[{form:ball(s*.165,1.32,.77,.075,.08,.04,-s*.4),paint:fur,cell:.026,bind:'ear',plain:1 as const},lining(ball(s*.165,1.32,.77,.075,.08,.04,-s*.4),ball(s*.164,1.32,.8,.046,.052,.07,-s*.4),inner,.024,.77)])
const tail=(fur:number,tip:number,tuft:number):Part[]=>[{form:curl([[0,.87,-.6],[0,.66,-.86],[0,.48,-1.04],[0,.49,-1.23]],[.05,.036,.032,.034]),paint:(_x,_y,z)=>z<-1.16?tip:fur,cell:.034,bind:'tail'},...(tuft?[{form:ball(0,.5,-1.27,tuft,tuft*1.05,tuft*1.7),paint:tip,cell:.04,bind:'tail',plain:1 as const}]:[])]
/** `mane` false: a lioness. */
export function lion(mane=true):Plan{
 const fur=0xd9a45a,dark=0x8f5426,{base,shared}=cat(fur,0xf4dfb8)
 const ruffle=(f:Field):Field=>(x,y,z)=>{const a=Math.atan2(y-1.1,x);return f(x,y,z)+.016*Math.sin(a*13)+.012*Math.sin(a*7+z*19)}
 const hair=ruffle(melt(.12,ball(0,1.12,.66,.37,.37,.17),ball(0,.9,.56,.27,.32,.2),ball(0,1.08,.5,.3,.31,.2)))
 return {...base,kind:'lion',fuzz:.35,parts:[...shared,...ears(mane?mix(fur,dark,.3):fur,0xf0cfae),...tail(fur,0x5e351d,.055),
  ...(mane?[{form:hair,paint:(x:number,y:number,z:number)=>mix(0xb87333,dark,.15+(.8-z)*1.6+(1-y)*.6+.18*Math.sin(Math.atan2(y-1.1,x)*13)),cell:.052,bind:'neck'},{form:ruffle(ball(0,1.15,.74,.305,.3,.12)),paint:0xc98842,cell:.048,bind:'head'}] as Part[]:[])],
  coat:'c*=.93+.16*haze(p*4.);'}
}
export function tiger():Plan{
 const fur=0xe98f3c,white=0xfff3df,{base,shared}=cat(fur,white)
 return {...base,kind:'tiger',fuzz:.35,parts:[...shared,...ears(0x2f2523,white),...tail(fur,0x2a1f1e,0)],
  coat:`float w=haze(p*vec3(5.,4.,5.))-.5,up=smoothstep(.56,.74,p.y),face=smoothstep(.74,.84,p.z)*step(.95,p.y),leg=smoothstep(.62,.45,p.y);
   float tailed=smoothstep(-.66,-.7,p.z),pi=3.14159;
   float gap=haze(vec3(p.x*3.,p.y*6.,p.z*3.)+4.),s=mix(mix(sin((p.z*8.6+w*1.5+.35*sin(p.y*9.))*pi),sin((p.y*13.+w*1.4)*pi),leg),sin(p.z*11.*pi),tailed),thin1=.62+.5*(1.-up)*(1.-leg)*(1.-tailed)-.35*smoothstep(.4,.75,gap);
   float k=edge(s,thin1,.03)*(1.-face);
   vec2 q=vec2(abs(p.x),p.y-1.2);float brow=sin(q.y*62.+q.x*q.x*150.)*step(.0,q.y)*smoothstep(.16,.1,q.x)+-1.*step(q.y,0.);k=max(k,face*edge(brow,.45,.05)*smoothstep(1.,.93,p.z));
   c=mix(c,vec3(1.,.87,.7),face*smoothstep(.12,.17,q.x)*smoothstep(1.13,1.07,p.y));float cheek=sin((p.y-q.x*.55)*58.);k=max(k,face*edge(cheek,.55,.05)*smoothstep(.17,.2,q.x)*step(p.z,.92));
   c=mix(c,vec3(.035,.022,.02),k);`}
}
type Bulk={fur:number,muzzle:number,leg?:number,round:number,size:number}
function bulky({fur,muzzle,round,leg=fur}:Bulk){
 const body=melt(.17,ball(0,.86,.32,.33,.37,.37),ball(0,.85,-.08,.38*round,.4*round,.48),ball(0,.83,-.42,.35*round,.39,.33),limb([[0,.98,.5],[0,1.1,.74]],[.28,.25]),
  both(limb([[.21,.78,.38],[.23,.44,.38],[.23,.14,.4]],[.21,.16,.135])),both(ball(.23,.095,.46,.13,.09,.16)),
  both(limb([[.2,.74,-.42],[.24,.42,-.36],[.24,.14,-.42]],[.26,.175,.135])),both(ball(.24,.095,-.35,.13,.09,.17)))
 const snout=round>1.05?.93:1,skull=melt(.09,ball(0,1.2,.9,.275*round,.255*round,.24),both(ball(.15,1.11,.98,.13*round,.12,.12)),limb([[0,1.13,1.02],[0,1.09,1.2*snout]],[.13,.1]))
 const rig=fourLegs({hips:[0,.85,-.4],chest:[0,.88,.32],r:.36,neck:[[0,1.0,.48]],neckR:.28,head:[0,1.12,.74],nose:[0,1.1,1.22],headR:.28,ear:[.2,1.4,.84],earTip:[.24,1.48,.83],eye:[0,1.215,1.1],
  tail:[[0,.98,-.7],[0,.9,-.8]],tailR:.07,front:{hip:[.22,.84,.36],knee:[.23,.44,.38],foot:[.23,.14,.4]},hind:{hip:[.22,.78,-.4],knee:[.24,.42,-.34],foot:[.24,.14,-.42]},legR:.155})
 const tip=1.295*snout,parts:Part[]=[{form:melt(.09,body,skull),paint:(_x,y,z)=>mix(fur,z>1&&y<1.2?muzzle:leg,z>1&&y<1.2?(z-1.03)*14:(.5-y)*4)},
  {form:melt(.03,ball(0,1.145,tip,.058,.038,.032)),paint:0x2b2122,cell:.022,bind:'head',plain:2,near:true},smile(skull,[[0,1.12,0],[.006,1.07,0],[.045,1.048,0],[.08,1.062,0]],.0085,0x3a2925,.95),
  {form:ball(0,.95,-.77,.075,.08,.08),paint:fur,cell:.05,bind:'tail'}]
 return {parts,tip,base:{cell:.075,middle:[0,.82,.2],half:1.14,...rig,mouth:[0,1.02,tip],room:[.46,1.0],gait:{stride:1.1,duty:.67,lift:.09,pace:.7,run:3,bob:.02},fuzz:.45} satisfies Partial<Plan>}
}
const round=(paint:number,inner:number,r:number,k=1):Part[]=>[1,-1].flatMap(s=>[{form:ball(s*.215*k,1.43*(k>1?1.015:1),.83,r,r,.055),paint,cell:.034,bind:'ear',plain:1 as const},lining(ball(s*.215*k,1.43*(k>1?1.015:1),.83,r,r,.055),ball(s*.214*k,1.43*(k>1?1.015:1),.87,r*.62,r*.62,.09),inner,.03,.83)])
export function bear():Plan{
 const fur=0x7d5334,{parts,base}=bulky({fur,muzzle:0xd9ad7c,leg:0x5c3a26,round:1,size:1})
 return {...base,kind:'bear',parts:[...parts,...round(fur,0xb98a63,.092),...paws(.23,.46,.13,0x5c3a26,0xe9dcc6),...paws(.24,-.35,.13,0x5c3a26,0xe9dcc6),...eyes(.105,1.235,1.128,.041,.35)],
  coat:'c*=.86+.28*haze(p*vec3(9.,3.5,7.));c=mix(c,c*1.35,smoothstep(1.02,1.24,p.y)*smoothstep(.75,.2,p.z)*.6);'}
}
export function panda():Plan{
 const ink=0x2f2a2c,{parts,base}=bulky({fur:0xf8f1e4,muzzle:0xfaf4e8,round:1.1,size:.9})
 return {...base,kind:'panda',parts:[...parts,...round(ink,0x4a4144,.1,1.03),...paws(.23,.46,.13,ink),...paws(.24,-.35,.13,ink),...eyes(.108,1.226,1.132,.036,.35)],
  coat:`float w=.05*(haze(p*7.)-.5),band=smoothstep(.13,.17,p.z+w)*smoothstep(.62,.58,p.z+w+(p.y-.9)*.12),legs=smoothstep(.62,.58,p.y+w-abs(p.x)*.1)*max(smoothstep(.09,.13,abs(p.x)+w*.5),smoothstep(.42,.36,p.y));band*=max(smoothstep(.1,.14,abs(p.x)+w*.5),smoothstep(.52,.58,p.y));
   vec2 q=vec2(abs(p.x)-.122,p.y-1.2);q=mat2(.82,-.57,.57,.82)*q;float patch1=(1.-edge(length(q/vec2(.062,.088)),1.,.05))*step(.95,p.z);
   c=mix(c,vec3(.028,.022,.025),max(max(band,legs),patch1));`}
}
