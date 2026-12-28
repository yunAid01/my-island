import {ball,both,curl,limb,melt} from '../../soft-form.ts'
import {mix} from '../../soft-parts.ts'
import {eyes,smile,thin,type Bone,type Leg,type P3,type Plan} from '../plan.ts'

/** Two stilts, a neck of five joints and a bent beak held upside down to feed. */
export function flamingo():Plan{
 const pink=0xf6a3a0,deep=0xec6f78,shank=0xe98a8f
 const neck:P3[]=[[0,1.0,.2],[0,1.14,.33],[0,1.3,.3],[0,1.44,.23],[0,1.58,.27]]
 const bones:Bone[]=[{name:'hips',parent:null,at:[0,.95,-.12],to:[0,.95,0],r:.17},{name:'chest',parent:'hips',at:[0,.95,0],to:[0,.98,.18],r:.17}]
 neck.slice(0,-1).forEach((at,i)=>bones.push({name:'neck'+i,parent:i?'neck'+(i-1):'chest',at,to:neck[i+1]!,r:.05}))
 bones.push({name:'head',parent:'neck3',at:neck[4]!,to:[0,1.58,.44],r:.07},{name:'eyes',parent:'head',at:[0,1.625,.33],to:[0,1.625,.33],r:.01},{name:'tail0',parent:'hips',at:[0,1.0,-.28],to:[0,.95,-.45],r:.08})
 for(const s of [1,-1])bones.push({name:'wing'+(s>0?'L':'R'),parent:'chest',at:[s*.12,1.06,.1],to:[s*.18,.96,-.3],r:.1})
 const legs:Leg[]=[1,-1].map((s,i)=>({name:s>0?'L':'R',hip:[s*.065,.86,-.02],knee:[s*.065,.45,-.05],foot:[s*.065,.05,-.01],bend:-1,offset:i*.5}))
 for(const {name,hip,knee,foot} of legs)bones.push({name:name+'u',parent:'hips',at:hip,to:knee,r:.045},{name:name+'l',parent:name+'u',at:knee,to:foot,r:.03},{name:name+'f',parent:name+'l',at:foot,to:[foot[0],0,.08],r:.03})
 return {kind:'flamingo',cell:.036,middle:[0,.84,0],half:.94,bones,legs,mouth:[0,1.42,.48],room:[.2,.42],gait:{stride:.62,duty:.62,lift:.13,pace:.42,bob:.012},fuzz:.35,
  parts:[{form:melt(.05,ball(0,.97,-.04,.165,.165,.28),ball(0,.99,-.3,.075,.07,.17,0,.3),curl(neck,[.085,.052,.043,.042,.05],4),ball(0,1.6,.3,.066,.066,.085)),paint:(_x,y,z)=>mix(pink,0xfbc4bd,(y-1.1)*2-(z<0?1:0))},
   {form:both(limb([[.065,.86,-.02],[.065,.72,-.03]],[.055,.026])),paint:pink,cell:.026,bind:undefined},
   {form:both(limb([[.065,.74,-.03],[.065,.45,-.05],[.065,.05,-.01]],[.02,.017,.015])),paint:shank,cell:.017,plain:1},{form:both(ball(.065,.45,-.05,.026)),paint:0xd86a75,cell:.02,plain:1},
   {form:both(melt(.012,...[-1,0,1].map(i=>limb([[.065,.03,-.01],[.065+i*.045,.014,.085-Math.abs(i)*.015]],[.017,.011])))),paint:shank,cell:.015,bind:'foot',plain:1},
   ...[1,-1].flatMap(s=>[{form:thin(melt(.05,ball(s*.135,.99,-.06,.085,.115,.25,0,.12),ball(s*.14,.96,-.27,.07,.06,.16,0,.25)),1.7,s*.15),paint:(_x:number,y:number,z:number)=>mix(deep,z<-.3?0x4a3336:pink,z<-.3?(-.3-z)*9:(y-.95)*5),cell:.034,bind:'wing'}]),
   {form:limb([[0,1.595,.35],[0,1.575,.43],[0,1.53,.468],[0,1.468,.472]],[.044,.036,.028,.014]),paint:(_x,y,z)=>z-.42>(y-1.56)*1.2?0x2f2526:0xffeadb,cell:.015,bind:'head',plain:1},
   ...eyes(.054,1.622,.325,.02,.9)],
  coat:'float a=haze(p*vec3(22.,30.,12.));c*=.92+.14*a;c=mix(c,c*vec3(.92,.7,.72),smoothstep(.5,.75,haze(p*vec3(12.,40.,9.)))*.35*step(p.y,1.12));'}
}
/** 참물범: a spindle with a dog's face, spots all over, flippers that steer. */
export function seal():Plan{
 const fur=0x9aa3a8,pale=0xe3e2d8
 const bones:Bone[]=[{name:'hips',parent:null,at:[0,.3,-.2],to:[0,.32,.08],r:.28},{name:'chest',parent:'hips',at:[0,.32,.08],to:[0,.36,.4],r:.28},{name:'neck0',parent:'chest',at:[0,.38,.42],to:[0,.46,.6],r:.23},{name:'head',parent:'neck0',at:[0,.46,.62],to:[0,.48,.86],r:.2},{name:'eyes',parent:'head',at:[0,.55,.82],to:[0,.55,.82],r:.01},
  {name:'tail0',parent:'hips',at:[0,.28,-.42],to:[0,.24,-.72],r:.17},{name:'tail1',parent:'tail0',at:[0,.24,-.74],to:[0,.22,-1.05],r:.12}]
 for(const s of [1,-1])bones.push({name:'wing'+(s>0?'L':'R'),parent:'chest',at:[s*.2,.22,.3],to:[s*.4,.1,.16],r:.08})
 return {kind:'seal',cell:.058,middle:[0,.36,-.08],half:1.12,bones,legs:[],mouth:[0,.44,.95],room:[.3,.95],gait:{stride:1.6,duty:.5,lift:0,pace:1.1,bob:0},fuzz:.15,
  parts:[{form:melt(.12,limb([[0,.24,-.8],[0,.27,-.5],[0,.31,-.1],[0,.34,.25],[0,.42,.55]],[.09,.18,.275,.27,.2]),ball(0,.5,.72,.185,.175,.18),both(ball(.05,.465,.875,.07,.058,.06))),paint:(_x,y)=>mix(fur,pale,(.3-y)*4)},
   ...[1,-1].flatMap(s=>[{form:melt(.04,limb([[s*.2,.22,.32],[s*.4,.1,.2]],[.075,.05]),ball(s*.4,.09,.17,.08,.03,.13)),paint:fur,cell:.04,bind:'wing'},
    {form:melt(.04,limb([[s*.03,.24,-.78],[s*.12,.22,-.98]],[.07,.045]),ball(s*.14,.22,-1.04,.075,.035,.13)),paint:fur,cell:.04,bind:'tail1'}]),
   {form:ball(0,.5,.938,.04,.028,.022),paint:0x2b2526,cell:.018,bind:'head',plain:2,near:true},smile(melt(.12,ball(0,.5,.72,.185,.175,.18),both(ball(.05,.465,.875,.07,.058,.06))),[[0,.475,0],[.01,.445,0],[.05,.43,0]],.007,0x4b4141,.8),...eyes(.102,.562,.848,.05,.6)],
  coat:'vec2 f=cells(p*vec3(11.,11.,9.)+haze(p*8.)*.5);float k=(1.-edge(f.x,.33,.05))*smoothstep(.12,.34,p.y);c=mix(c,vec3(.16,.17,.19),k*.75*(1.-smoothstep(.76,.84,p.z)));c*=.95+.1*haze(p*5.);'}
}
