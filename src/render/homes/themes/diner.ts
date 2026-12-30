import * as T from 'three'
import {type Build,navy,steel,cream,oak,walnut,rubber,gold,red,teal,still,piece,glows,cushion} from './parts.ts'
import {steam} from './bath.ts'

export const retroFridge:Build=(model,c)=>{
 const deep=new T.Color(c).multiplyScalar(.84).getHex()
 piece(model,'body',y=>{
  for(const s of [-1,1])y.lathe(steel,[[0,0],[.05,0],[.05,.1],[0,.1]],[s*.5,0,.34],undefined,10)
  for(const s of [-1,1])y.slab(c,[s*.6,1.14,-.06],[.13,2.1,1.02],.06);y.slab(c,[0,2.13,-.06],[1.33,.17,1.02],.08);y.slab(c,[0,.17,-.06],[1.33,.17,1.02],.07);y.slab(cream,[0,1.14,-.52],[1.2,2,.07],.02)
  y.slab(c,[0,1.52,-.06],[1.2,.07,.96],.02);for(const h of [.62,1.02])y.slab(0xe6f2f2,[0,h,-.08],[1.1,.03,.8],.012)
  for(let i=0;i<3;i++){y.lathe((_,h)=>h>.24?red:h>.07&&h<.16?0xffe6b0:0xf6f3ea,[[0,0],[.07,0],[.075,.02],[.075,.07],[.075,.16],[.04,.22],[.035,.24],[.04,.245],[.04,.28],[0,.285]],[-.36+i*.19,1.035,.02],undefined,12)}
  y.slab(0xf3d27a,[.3,1.09,-.02],[.3,.11,.24],.02);for(let i=0;i<4;i++)y.lathe([red,0x7fae4d,gold,red][i]!,[[0,-.075],[.05,-.055],[.078,0],[.055,.055],[.015,.062],[0,.05]],[-.33+i*.2,.71,.05],undefined,14)
  y.slab(0x8fc3cf,[0,.36,-.06],[1.06,.24,.74],.04)
  y.slab(c,[0,1.84,.5],[1.3,.6,.13],.06);y.slab(cream,[0,1.84,.565],[1.12,.05,.015],.006);y.tube(steel,[[.44,1.72,.57],[.44,1.7,.62],[.44,1.6,.62]],.026);y.slab(gold,[-.38,1.98,.57],[.34,.07,.014],.006)
 },[0,0,0],.36)
 const door=piece(model,'retro-door',y=>{
  y.slab(c,[.645,0,0],[1.29,1.26,.13],.06);y.slab(cream,[.645,.32,.066],[1.12,.05,.015],.006);y.slab(deep,[.645,-.5,.066],[1.12,.05,.012],.005)
  y.tube(steel,[[1.09,.5,.07],[1.09,.47,.13],[1.09,.12,.13],[1.09,.09,.07]],.026)
  y.slab(cream,[.645,-.2,-.09],[1.0,.16,.1],.03);y.slab(0xfff7e0,[.5,.05,.075],[.26,.2,.012],.004,[0,0,.08]);y.lathe(red,[[0,0],[.022,0],[.018,.016],[0,.02]],[.5,.13,.08],[Math.PI/2,0,0],10)
 },[-.645,.87,.5],.36)
 const lamp=piece(model,'fridge-light',y=>y.slab(0xfff3cf,[0,0,0],[.7,.03,.1],.012),[0,1.47,.2]),lit=glows(lamp,0xffe9b0)
 return u=>{door.rotation.y=-1.7*u;lit.emissiveIntensity=1.6*u}
}
export const oven:Build=(model,c)=>{
 piece(model,'range',y=>{
  y.slab(navy,[0,.05,-.02],[1.3,.1,.94],.03);y.slab(c,[0,.5,-.04],[1.42,.84,1.02],.07);y.slab(cream,[0,.955,-.02],[1.46,.08,1.1],.035)
  y.slab(c,[0,1.2,-.5],[1.42,.46,.12],.05);y.slab(cream,[0,1.22,-.435],[.42,.26,.02],.01)
  for(let i=0;i<4;i++)y.lathe(i%2?cream:gold,[[0,0],[.055,0],[.05,.045],[0,.05]],[[-.55,-.36,.36,.55][i]!,.84,.47],[Math.PI/2,0,0],14)
  for(const x of [-.36,.36]){y.lathe(navy,[[0,0],[.25,0],[.25,.025],[0,.03]],[x,.99,-.06],undefined,24);for(let i=0;i<4;i++)y.slab(rubber,[x,1.035,-.06],[.44,.03,.03],.012,[0,i*Math.PI/4,0])}
  y.slab(cream,[0,.44,.49],[1.16,.58,.05],.025);y.slab(navy,[0,.41,.518],[.86,.36,.02],.01);y.tube(steel,[[-.46,.685,.52],[-.46,.685,.565],[.46,.685,.565],[.46,.685,.52]],.022)
  // Round-bellied kettle with a wooden grip.
  y.lathe((_,h)=>h<.05?navy:teal,[[0,0],[.17,0],[.2,.05],[.2,.12],[.15,.2],[.08,.235],[.075,.25],[0,.265]],[.36,1.05,-.06],undefined,24);y.tube(teal,[[.53,1.13,-.06],[.64,1.21,-.06],[.67,1.28,-.06]],.03);y.tube(steel,[[.21,1.24,-.06],[.24,1.42,-.06],[.48,1.42,-.06],[.51,1.24,-.06]],.014,6);y.tube(oak,[[.28,1.43,-.06],[.44,1.43,-.06]],.028)
  y.lathe((_,h)=>h>.16?steel:red,[[0,0],[.18,0],[.2,.03],[.2,.16],[.21,.17],[.1,.215],[0,.22]],[-.36,1.05,-.06],undefined,24);y.lathe(navy,[[0,0],[.03,0],[.035,.03],[0,.045]],[-.36,1.265,-.06],undefined,10);for(const s of [-1,1])y.slab(navy,[-.36+s*.22,1.16,-.06],[.08,.03,.1],.013)
 },[0,0,0],.4)
 const window=piece(model,'oven-window',y=>{y.slab(0xb85a26,[0,0,0],[.78,.29,.012],.005);y.slab(0xe8b06a,[0,-.05,.008],[.36,.1,.008],.003)},[0,.41,.531]),lit=glows(window,0xff8a2c),fog=steam(model,'steam',4,[.67,1.3,-.06],.17,.6)
 return (u,t)=>{lit.emissiveIntensity=u*(.95+.12*Math.sin(t*9));fog(u,t)}
}
export const bar:Build=(model,c)=>{
 const pale=new T.Color(c).lerp(new T.Color(0xfff0d0),.62).getHex()
 piece(model,'counter',y=>{
  y.slab(walnut,[0,.06,-.02],[2.4,.12,.66],.03);y.slab(pale,[0,.55,-.03],[2.5,.88,.74],.05)
  for(let i=0;i<9;i++)y.lathe(i%2?c:pale,[[0,-.4],[.115,-.4],[.125,-.37],[.125,.37],[.115,.4],[0,.4]],[-1.1+i*.275,.55,.3],undefined,14)
  y.slab(oak,[0,1.03,0],[2.66,.1,.98],.045);y.slab(0xd8a567,[0,1.083,0],[2.5,.012,.84],.005);y.tube(gold,[[-1.16,.22,.44],[1.16,.22,.44]],.026)
  for(const x of [-.9,0,.9])y.tube(gold,[[x,.22,.44],[x,.22,.36]],.02)
  // Candy jars, a soda siphon and a slice of cake under glass.
  for(const [x,color] of [[-1.05,red],[-.78,0x7fae4d]] as const){y.lathe((_,h)=>h>.25?gold:h<.19?color:0xe6f3f3,[[0,0],[.1,0],[.115,.03],[.115,.19],[.09,.25],[.095,.255],[.095,.29],[.02,.31],[.02,.34],[0,.345]],[x,1.09,-.18],undefined,18)}
  y.lathe((_,h)=>h>.3?steel:0x7fc3cf,[[0,0],[.075,0],[.085,.03],[.085,.2],[.04,.3],[.045,.31],[.045,.37],[0,.38]],[-.48,1.09,-.2],undefined,16);y.tube(steel,[[-.48,1.44,-.2],[-.4,1.47,-.2],[-.37,1.41,-.2]],.014,6)
  y.lathe(cream,[[0,0],[.1,0],[.03,.02],[.03,.09],[.21,.11],[.21,.13],[0,.13]],[.72,1.09,-.12],undefined,26);y.lathe((_,h)=>h<.05?0xc9824a:h<.075?cream:h<.12?0xc9824a:0xfff1e4,[[0,0],[.15,0],[.15,.05],[.15,.075],[.15,.12],[.15,.15],[.13,.17],[0,.17]],[.72,1.22,-.12],undefined,24)
  for(let i=0;i<6;i++){const a=i*1.047;y.lathe(red,[[0,0],[.024,.012],[.02,.035],[0,.05]],[.72+Math.cos(a)*.1,1.385,-.12+Math.sin(a)*.1],undefined,8)}
  y.slab(cream,[.16,1.17,.02],[.3,.18,.02],.008,[-.25,0,0]);for(let i=0;i<3;i++)y.slab(navy,[.14,1.21-i*.04,.031+i*.01],[.18-.03*i,.012,.004],.002,[-.25,0,0])
 },[0,0,0],.6)
 return still
}
export const booth:Build=(model,c)=>{
 const pale=new T.Color(c).lerp(new T.Color(0xfff0d0),.7).getHex(),deep=new T.Color(c).multiplyScalar(.82).getHex()
 piece(model,'booth',y=>{
  y.slab(walnut,[0,.08,-.66],[2.5,.16,.74],.03);y.slab(pale,[0,.28,-.64],[2.6,.28,.82],.05);y.slab(pale,[0,.84,-1.02],[2.64,1.3,.13],.05);y.slab(oak,[0,1.5,-1.02],[2.7,.08,.19],.035)
  cushion(y,c,[0,.5,-.6],[2.56,.2,.86])
  for(let i=0;i<8;i++)y.lathe(i%2?deep:c,[[0,-.4],[.09,-.4],[.14,-.34],[.155,-.2],[.155,.2],[.14,.34],[.09,.4],[0,.4]],[-1.11+i*.317,1.02,-.9],undefined,14)
  for(const s of [-1,1]){y.lathe(gold,[[0,0],[.1,0],[.1,.02],[0,.02]],[s*1.05,1.54,-1.02],undefined,14)}
  // Pedestal table with a steel edge, coffee, and a sundae for two.
  y.lathe(steel,[[0,0],[.34,0],[.34,.025],[.27,.05],[.07,.08],[.055,.14],[.055,.78],[.16,.82],[0,.82]],[0,0,.52],undefined,26)
  y.slab(cream,[0,.865,.52],[1.7,.07,.86],.03);y.slab(steel,[0,.862,.52],[1.73,.045,.89],.022)
  for(const s of [-1,1]){y.lathe(cream,[[0,0],[.12,.004],[.15,.025],[0,.02]],[s*.52,.905,.6],undefined,22);y.lathe((_,h)=>h>.1?0x6d4128:s<0?teal:red,[[0,0],[.05,0],[.075,.04],[.08,.12],[.072,.12],[.07,.105],[0,.105]],[s*.52,.92,.6],undefined,18);y.ring(s<0?teal:red,.032,.011,[s*.52+.095,.985,.6])}
  y.lathe((_,h)=>h<.13?0xe6f3f3:h<.2?0xf4b7a4:cream,[[0,0],[.075,0],[.02,.02],[.02,.09],[.06,.13],[.1,.2],[.085,.26],[.05,.31],[0,.33]],[0,.9,.46],undefined,20);y.lathe(red,[[0,0],[.03,.015],[.028,.045],[0,.055]],[0,1.225,.46],undefined,12);y.tube(oak,[[.05,1.12,.46],[.13,1.33,.44]],.013,6)
  y.slab(steel,[.74,.96,.3],[.14,.13,.1],.03);y.slab(0xfffdf6,[.74,1.03,.3],[.09,.06,.05],.01)
 },[0,0,0],.62)
 return still
}
export const stove:Build=(model,c)=>{
 piece(model,'heater',y=>{
  y.lathe((_,h)=>h<.09?navy:h<.16?gold:cream,[[0,0],[.44,0],[.46,.03],[.46,.09],[.43,.12],[.43,.16],[.4,.18],[.38,.3],[0,.31]],[0,0,0],undefined,32)
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;y.tube(steel,[[Math.cos(a)*.36,.29,Math.sin(a)*.36],[Math.cos(a)*.38,.56,Math.sin(a)*.38],[Math.cos(a)*.36,.84,Math.sin(a)*.36]],.011,5)}
  for(const h of [.42,.7])y.ring(steel,.378,.012,[0,h,0],[Math.PI/2,0,0])
  y.lathe(c,[[0,0],[.38,0],[.42,.03],[.42,.09],[.36,.13],[.3,.14],[0,.14]],[0,.83,0],undefined,32);y.tube(steel,[[-.42,.86,0],[-.5,.72,0],[-.42,.56,0]],.015,6);y.tube(steel,[[.42,.86,0],[.5,.72,0],[.42,.56,0]],.015,6)
  y.lathe(navy,[[0,0],[.055,0],[.05,.04],[0,.045]],[0,.12,.42],[Math.PI/2,0,0],14)
  y.lathe(gold,[[0,0],[.2,0],[.23,.05],[.22,.13],[.13,.22],[.08,.235],[.075,.25],[0,.265]],[0,.97,0],undefined,26);y.tube(gold,[[.19,1.05,0],[.31,1.15,0],[.35,1.23,0]],.028);y.tube(walnut,[[-.14,1.18,0],[-.1,1.38,0],[.1,1.38,0],[.14,1.18,0]],.02)
 },[0,0,0],.45)
 const fire=piece(model,'stove-fire',y=>{y.lathe(0xf0a35c,[[0,0],[.25,0],[.29,.1],[.29,.4],[.25,.5],[0,.5]],[0,.31,0],undefined,24);for(let i=0;i<5;i++)y.ring(0xc4632f,.292,.012,[0,.4+i*.08,0],[Math.PI/2,0,0])}),lit=glows(fire,0xff6a1f),fog=steam(model,'steam',4,[.35,1.26,0],.16,.6)
 const light=new T.PointLight(0xff9a4a,0,5);light.position.set(0,.6,.6);model.add(light)
 return (u,t)=>{lit.emissiveIntensity=u*(1+.12*Math.sin(t*8.3)+.07*Math.sin(t*13));light.intensity=3.2*u*(1+.08*Math.sin(t*8.3));light.visible=u>.02;fog(u,t)}
}
