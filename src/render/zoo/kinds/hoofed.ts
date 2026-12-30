import {ball,both,limb,melt} from '../../parts/soft-form.ts'
import {mix} from '../../parts/soft-parts.ts'
import {eyes,fourLegs,hoof,lining,thin,type Plan} from '../plan.ts'

/** Black hooves, a brush of a mane, and stripes that turn from the ribs round the rump and down the legs. */
export function zebra():Plan{
 const white=0xf6efe2,ink=0x2f2829
 const body=melt(.12,ball(0,1.03,.34,.25,.31,.33),ball(0,.99,-.02,.285,.31,.46),ball(0,1.06,-.42,.27,.31,.33),
  limb([[0,1.12,.46],[0,1.42,.72],[0,1.65,.86]],[.22,.155,.13]),
  both(limb([[.13,.95,.4],[.15,.52,.42],[.15,.1,.41]],[.15,.072,.055])),both(ball(.15,.5,.425,.072)),
  both(limb([[.13,1.02,-.44],[.16,.7,-.4],[.16,.5,-.52],[.16,.1,-.47]],[.21,.125,.07,.056])))
 const head=melt(.07,ball(0,1.71,.94,.145,.16,.2),limb([[0,1.68,1.0],[0,1.53,1.26]],[.13,.098]),ball(0,1.5,1.3,.1,.085,.085))
 const rig=fourLegs({hips:[0,1.06,-.42],chest:[0,1.04,.36],r:.3,neck:[[0,1.2,.5],[0,1.44,.74]],neckR:.17,head:[0,1.66,.87],nose:[0,1.52,1.28],headR:.15,ear:[.085,1.83,.86],earTip:[.12,2.0,.84],eye:[0,1.72,1.04],
  tail:[[0,1.22,-.7],[0,.95,-.82],[0,.62,-.84]],front:{hip:[.15,.98,.4],knee:[.15,.5,.42],foot:[.15,.1,.41]},hind:{hip:[.15,1.0,-.42],knee:[.16,.5,-.52],foot:[.16,.1,-.47]},legR:.075})
 return {kind:'zebra',cell:.062,middle:[0,1.02,.22],half:1.12,...rig,mouth:[0,1.44,1.34],room:[.36,.95],gait:{stride:1.35,duty:.64,lift:.1,pace:.95,run:4.2,bob:.018},
  parts:[{form:melt(.06,body,head),paint:(_x,y,z)=>mix(white,0x3a3233,(z-1.2-(y-1.6)*.25)*14)},
   {form:thin(limb([[0,1.24,.36],[0,1.52,.58],[0,1.78,.76],[0,1.86,.92]],[.1,.125,.115,.05]),2.6),paint:white,cell:.05,bind:'neck'},
   ...[1,-1].map(s=>({form:melt(.02,ball(s*.1,1.9,.85,.045,.115,.035,-s*.28)),paint:0xd9cfc4,cell:.032,bind:'ear',plain:1 as const})),
   ...[1,-1].map(s=>lining(ball(s*.1,1.9,.85,.045,.115,.035,-s*.28),ball(s*.102,1.905,.88,.027,.085,.06,-s*.28),0x5d4a48,.024,.85)),
   {form:limb([[0,1.2,-.7],[0,.95,-.82],[0,.78,-.84]],[.04,.032,.03]),paint:white,cell:.035,bind:'tail'},{form:melt(.05,ball(0,.68,-.845,.055,.17,.055)),paint:ink,cell:.04,bind:'tail',plain:1},
   ...[1,-1].flatMap(s=>[hoof(s*.15,.42,.066,.1,ink),hoof(s*.16,-.46,.066,.1,ink)]),
   ...[1,-1].map(s=>({form:ball(s*.045,1.53,1.372,.017,.022,.014),paint:0x120d0e,cell:.014,bind:'head',plain:1 as const,near:true})),
   ...eyes(.125,1.725,1.045,.047,.82)],
  coat:`float w=haze(p*vec3(4.,5.,5.))-.5,leg=smoothstep(.86,.6,p.y),rump=smoothstep(-.12,-.6,p.z)*smoothstep(.5,.9,p.y);
   float neck=smoothstep(.42,.62,p.z)*smoothstep(1.1,1.25,p.y),face=smoothstep(1.52,1.72,p.y+(p.z-.86)*.75)*smoothstep(.8,.92,p.z);
   #define BAND(t) sin(((t)+w*.75)*3.52)
   float s=mix(BAND(p.z*7.6),BAND((p.z*.5+p.y*.62)*8.6),smoothstep(.35,.65,neck));s=mix(s,BAND(p.z*4.6-p.y*6.8+5.2),smoothstep(.3,.7,rump));s=mix(s,BAND(p.y*13.),leg);s=mix(s,BAND(length(vec2(p.x*1.5,(p.z-.94)*.8+(1.72-p.y)*.75))*17.),face);
   float belly=(1.-leg)*smoothstep(.82,.7,p.y)*(1.-neck);
   float k=edge(s,-.02+belly*1.3+w*.35+leg*.12,.03);if(p.y<1.5+(p.z-1.2)*2.||p.z<1.16)c=mix(c,vec3(.032,.024,.026),k);`}
}
/** 꽃사슴: white flowers on a russet back, a pale belly and rump, small antlers. */
export function deer(antlers=true):Plan{
 const coat=0xb0703f,pale=0xf5e6cc
 const body=melt(.09,ball(0,.8,.24,.175,.22,.25),ball(0,.78,-.03,.185,.205,.33),ball(0,.83,-.29,.185,.21,.23),
  limb([[0,.92,.36],[0,1.14,.52],[0,1.3,.58]],[.14,.095,.085]),
  both(limb([[.09,.74,.3],[.1,.41,.31],[.1,.08,.3]],[.1,.046,.034])),both(limb([[.09,.8,-.3],[.11,.55,-.27],[.11,.4,-.37],[.11,.08,-.33]],[.145,.08,.044,.034])))
 const head=melt(.05,ball(0,1.36,.64,.115,.12,.14),limb([[0,1.33,.68],[0,1.24,.86]],[.09,.056]))
 const rig=fourLegs({hips:[0,.83,-.28],chest:[0,.82,.26],r:.2,neck:[[0,.96,.38],[0,1.14,.52]],neckR:.1,head:[0,1.31,.6],nose:[0,1.22,.88],headR:.11,ear:[.09,1.44,.6],earTip:[.2,1.52,.58],eye:[0,1.37,.73],
  tail:[[0,.96,-.48],[0,.86,-.56],[0,.78,-.57]],front:{hip:[.1,.76,.3],knee:[.1,.41,.31],foot:[.1,.08,.3]},hind:{hip:[.1,.8,-.29],knee:[.11,.4,-.37],foot:[.11,.08,-.33]},legR:.05})
 return {kind:'deer',cell:.045,middle:[0,.86,.16],half:.94,...rig,mouth:[0,1.19,.9],room:[.26,.68],gait:{stride:.95,duty:.6,lift:.11,pace:.8,run:5,bob:.02},
  parts:[{form:melt(.05,body,head),paint:(x,y,z)=>{const under=Math.min(1,Math.max(0,(.72-y)*7))*(y>.55?1:0),throat=z>.5&&y<1.3-(z-.66)*.5&&y>1?.75:0,rear=z<-.42?.9:0;return mix(coat,pale,Math.max(under,throat,rear,y<.5?.25:0,z>.72&&y<1.25?.7:0))}},
   ...[1,-1].flatMap(s=>[{form:ball(s*.165,1.475,.585,.1,.05,.03,s*.42),paint:coat,cell:.02,bind:'ear',plain:1 as const},lining(ball(s*.165,1.475,.585,.1,.05,.03,s*.42),ball(s*.168,1.475,.61,.075,.031,.05,s*.42),0xf0cdb4,.02,.585),
    ...(antlers?[{form:melt(.012,limb([[s*.05,1.45,.6],[s*.1,1.6,.55],[s*.17,1.72,.55],[s*.17,1.84,.6]],[.023,.02,.017,.014]),limb([[s*.1,1.6,.55],[s*.09,1.7,.64]],[.017,.013])),paint:0x8a6547,cell:.017,bind:'head',plain:1 as const}]:[]),
    hoof(s*.1,.31,.042,.075,0x3b2c27),hoof(s*.11,-.32,.042,.075,0x3b2c27)]),
   {form:melt(.03,ball(0,.86,-.535,.04,.1,.045)),paint:pale,cell:.032,bind:'tail'},
   {form:ball(0,1.262,.905,.034,.026,.024),paint:0x2b2122,cell:.016,bind:'head',plain:2,near:true},...eyes(.092,1.375,.72,.036,.8)],
  coat:`vec3 q=p*vec3(9.,9.5,9.5);vec2 f=cells(q);float up=smoothstep(.74,.84,p.y)*smoothstep(1.06,.96,p.y)*smoothstep(-.47,-.4,p.z)*smoothstep(.42,.34,p.z)*smoothstep(.03,.07,abs(p.x));
   c=mix(c,vec3(.95,.87,.74),(1.-edge(f.x,.31,.03))*up);c=mix(c,c*.55,smoothstep(.035,.012,abs(p.x))*smoothstep(.85,.95,p.y)*step(p.z,.4));`}
}
/** Net-patterned coat, a sloping back and a neck as long as the legs. */
export function giraffe():Plan{
 const cream=0xf3dcae,horn=0x4a3026
 const body=melt(.2,ball(0,2.42,.42,.39,.52,.44),ball(0,2.28,-.08,.41,.46,.58),ball(0,2.16,-.52,.37,.43,.4),
  limb([[0,2.7,.62],[0,3.5,1.02],[0,4.35,1.36]],[.33,.215,.17]),
  both(limb([[.19,2.15,.5],[.21,1.16,.5],[.21,.14,.48]],[.24,.115,.082])),both(ball(.21,1.14,.51,.12)),
  both(limb([[.18,2.1,-.55],[.22,1.45,-.48],[.22,1.12,-.64],[.22,.14,-.57]],[.29,.175,.11,.082])))
 const head=melt(.09,ball(0,4.52,1.48,.185,.2,.25),limb([[0,4.48,1.55],[0,4.3,1.92]],[.165,.115]),ball(0,4.27,1.97,.125,.1,.1))
 const rig=fourLegs({hips:[0,2.18,-.5],chest:[0,2.42,.42],r:.45,neck:[[0,2.75,.66],[0,3.3,.93],[0,3.85,1.16]],neckR:.24,head:[0,4.4,1.38],nose:[0,4.28,1.98],headR:.18,ear:[.16,4.62,1.36],earTip:[.36,4.66,1.32],eye:[0,4.55,1.6],
  tail:[[0,2.42,-.86],[0,2.0,-.98],[0,1.5,-1.0]],front:{hip:[.2,2.25,.48],knee:[.21,1.14,.5],foot:[.21,.14,.48]},hind:{hip:[.2,2.05,-.52],knee:[.22,1.12,-.64],foot:[.22,.14,-.57]},legR:.13},[.14,.64,0,.5])
 return {kind:'giraffe',cell:.105,middle:[0,2.45,.5],half:2.52,...rig,mouth:[0,4.2,2.05],room:[.5,1.2],gait:{stride:2.5,duty:.66,lift:.2,pace:1.15,bob:.035},
  parts:[{form:melt(.09,body,head),paint:cream},
   {form:thin(limb([[0,3.0,.56],[0,3.7,.9],[0,4.45,1.2]],[.13,.13,.1]),3),paint:0x9a5a2c,cell:.075,bind:'neck',plain:1},
   ...[1,-1].flatMap(s=>[{form:ball(s*.29,4.64,1.35,.16,.075,.045,s*.22),paint:cream,cell:.05,bind:'ear',plain:1 as const},lining(ball(s*.29,4.64,1.35,.16,.075,.045,s*.22),ball(s*.3,4.64,1.38,.12,.046,.08,s*.22),0xe5b592,.036,1.35),
    {form:melt(.03,limb([[s*.075,4.64,1.42],[s*.1,4.9,1.36]],[.05,.04])),paint:0xc98f55,cell:.045,bind:'head',plain:1 as const},{form:ball(s*.102,4.93,1.355,.066,.058,.066),paint:horn,cell:.045,bind:'head',plain:1 as const},
    hoof(s*.21,.5,.1,.15,horn),hoof(s*.22,-.55,.1,.15,horn),{form:ball(s*.05,4.33,2.055,.02,.03,.016),paint:0x5b3b30,cell:.017,bind:'head',plain:1 as const,near:true}]),
   {form:limb([[0,2.4,-.84],[0,2.0,-.98],[0,1.62,-1.0]],[.055,.04,.03]),paint:cream,cell:.05,bind:'tail',plain:1},{form:ball(0,1.45,-1.0,.065,.24,.065),paint:horn,cell:.055,bind:'tail',plain:1},
   ...eyes(.158,4.555,1.6,.062,.82)],
  coat:`float face=smoothstep(1.52,1.66,p.z)*smoothstep(3.9,4.1,p.y),size=mix(3.4,4.7,smoothstep(2.6,4.2,p.y));size=mix(size,5.4,smoothstep(1.9,1.3,p.y));
   vec3 q=p*size*vec3(1.,.8,.95)+.22*vec3(haze(p*6.),haze(p*6.+9.),haze(p*6.+5.));vec2 f=cells(q);float shin=smoothstep(1.,.72,p.y);
   float k=edge(f.y-f.x,.115+shin*.5,.02)*(1.-face)*(1.-shin);vec3 tan1=mix(vec3(.42,.16,.045),vec3(.56,.25,.075),haze(floor(q)*3.+p*2.));
   c=mix(c,tan1*(.9+.25*smoothstep(0.,.5,f.y-f.x)),k);c=mix(c,vec3(.72,.5,.3),face*.45);`}
}
