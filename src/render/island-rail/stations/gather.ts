import * as T from 'three'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {brass,cream,cut,darkOak,hoop,iron,red,roundHead,turned} from '../parts.ts'
import {bench,clock,platform,type Look} from './platform.ts'

// 다모여역: the big one by the harbour. A clock tower everyone can see, two
// long canopies, and a round bench where four friends wait for the fourth.
const look:Look={deck:0xf0e6d2,edge:0xfbf5e8,post:0x23508a,cap:0x3a7fc4,sign:['#fffaf0','#3a7fc4','#23508a']}
const roof=[0x3a7fc4,0x67a6dd,0x2f6cad,0x3a7fc4],white=0xfbf5e8,warm=0xf1e7d2,flag=[0xe8604c,0xf4c04f,0x5fb39a,0x67a6dd,0xf2a0b5]
function canopy(k:Joiner,side:number){
 // Iron columns branch into curved brackets under a scalloped blue edge.
 for(const x of [1.95,3.75,5.55]){
  turned(k,0x23508a,side*x,0,-1.55,[[.17,0],[.17,.1],[.09,.22],[.065,.34],[.055,2.05],[.1,2.16],[.1,2.24]],14);hoop(k,brass,side*x,.36,-1.55,.075,.018,{rx:Math.PI/2})
  for(const s of [-1,1])k.tube(0x23508a,.03,[[side*x,1.62,-1.55],[side*x+s*.16,2.02,-1.55],[side*x+s*.62,2.26,-1.55]],6);k.tube(0x23508a,.03,[[side*x,1.62,-1.55],[side*x,2,-1.35],[side*x,2.3,-.95]],6)
 }
 k.box(white,side*3.78,2.3,-1.55,4.5,.12,.14)
 const line=slope(1.5,.5,4,-.1);k.within(side*3.78,2.34,-2.35,{},()=>{for(const ry of [0,Math.PI])k.within(0,0,0,{ry},()=>{for(let j=3;j>=0;j--)k.row('round',roof,line,j,2.28,.34)});k.box(0x23508a,0,.52,0,4.6,.1,.16);k.box(warm,0,.02,0,4.4,.06,2.7);k.valance([0xfbf5e8,0x67a6dd],0,-.04,1.46,4.5,16,.24)})
}
export const gatherStation=()=>platform(233,'다모여역','넷이 모이면 출발',13,look,-4.7,({k,glow})=>{
 k.within(0,0,-3.75,{},()=>{
  // Hall front with three tall arches.
  const w=3.1,f=1.05
  k.box(warm,0,1.35,0,w,2.7,f*2);k.box(0xdcd3c0,0,.14,0,w+.2,.28,f*2+.2);k.box(white,0,2.76,0,w+.3,.16,f*2+.3)
  // The same doors face the harbour path, so nobody arrives at a blank wall.
  for(const turn of [1,-1])k.within(0,0,0,{ry:turn>0?0:Math.PI},()=>{
  for(const x of [-1,0,1]){k.within(x,.02,f,{},()=>{cut(k,white,roundHead(.86,2.06+(x?0:.24)),0,.09);cut(k,x?0x2f6cad:0x7c4c30,roundHead(.66,1.94+(x?0:.24)),.05,.06);if(x){for(const u of [-.11,.11])k.box(white,u,.95,.12,.035,1.7,.02);for(const y of [.62,1.2])k.box(white,0,y,.12,.62,.035,.02)}else{for(const s of [-1,1]){k.box(0x9a6640,s*.155,.86,.115,.28,1.6,.03);k.pole(brass,s*.05,.9,.15,.018,.24)}}});if(x)glow.flat(roundHead(.6,1.88),x,.05,-3.75+(f+.113)*turn,turn>0?0:Math.PI)}
  for(const s of [-1,1])for(const e of [.5,1.5])k.box(white,s*e,1.4,f+.06,.12,2.6,.12)
  })
  // Low hipped shoulders, then the clock tower above the door.
  for(let j=0;j<5;j++){const g=new T.CylinderGeometry(1.02+.29*(4-j),1.02+.29*(5-j)+.07,.17,4,1);g.rotateY(Math.PI/4);g.scale(1,1,.76);k.put(g,roof[j%3]!,0,2.93+j*.135,0,undefined,.02);g.dispose()}
  k.box(white,0,3.9,.05,1.36,1.5,1.36);k.box(warm,0,3.32,.05,1.48,.14,1.48);k.box(brass,0,4.62,.05,1.5,.06,1.5);k.box(white,0,4.7,.05,1.62,.14,1.62)
  for(const s of [-1,1])for(const e of [-1,1])k.box(warm,s*.66,3.95,.05+e*.66,.14,1.3,.14)
  for(const a of [0,1,2,3])k.within(0,0,.05,{ry:a*Math.PI/2},()=>clock(k,0,3.98,.69,.45,0x23508a))
  // Open belfry with a bell that rings the last call.
  for(const s of [-1,1])for(const e of [-1,1])k.box(white,s*.54,5.16,.05+e*.54,.16,.8,.16);k.box(white,0,5.6,.05,1.36,.12,1.36);turned(k,brass,0,4.98,.05,[[0,.42],[.09,.41],[.16,.28],[.2,.1],[.29,0],[.25,0]],20);k.ball(iron,0,4.96,.05,.055);k.box(darkOak,0,5.46,.05,1.1,.09,.1)
  k.spire({line:slope(.98,1.5,6,.32),y:5.64,colors:roof,tile:'round',step:.3});turned(k,brass,0,7.08,0.05,[[.1,0],[.05,.09],[.12,.2],[.03,.32],[.02,.8],[0,.82]],12)
  k.within(.0,7.72,.05,{},()=>{const s=new T.Shape();s.moveTo(0,.14);s.quadraticCurveTo(.3,.24,.62,.08);s.quadraticCurveTo(.4,-.02,.62,-.16);s.quadraticCurveTo(.3,-.02,0,-.14);s.closePath();cut(k,red,s,-.015,.03)})
 })
 for(const s of [-1,1])canopy(k,s)
 // Bunting swings from the tower to the ends of both canopies.
 for(const s of [-1,1]){const p=(t:number)=>[s*(.72+t*5.35),4.55-1.85*t-.75*Math.sin(t*Math.PI),-2.85+t*1.1] as [number,number,number];k.tube(0xe4cd9c,.014,Array.from({length:9},(_,i)=>p(i/8)),4)
  for(let i=0;i<13;i++){const [x,y,z]=p((i+.7)/14),g=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.13,0),new T.Vector2(.13,0),new T.Vector2(0,-.29)]),{depth:.012,bevelEnabled:false});k.put(g,flag[i%5]!,x,y,z,{rz:s*-.22,ry:s*-.2},0);g.dispose()}}
 // Four-seat ring bench round a potted tree, one colour for each friend.
 k.within(3.75,0,-2.95,{},()=>{
  turned(k,white,0,0,0,[[.44,0],[.48,.08],[.42,.5],[.5,.56],[.5,.64],[.4,.64],[.38,.56],[0,.56]],24);k.tube(0x8a5f41,.07,[[0,.5,0],[.03,.95,0],[-.02,1.35,0]],7)
  for(let i=0;i<15;i++){const a=i*2.4,q=.1+.3*Math.sqrt(i/15);k.ball([0x6fae5b,0x5c9a4f,0x86c06a][i%3]!,Math.cos(a)*q,1.62+.3*Math.sin(i*1.9)*(1-i/18),Math.sin(a)*q,.24,.19,.22,{ry:a})}
  for(let i=0;i<4;i++)k.within(0,0,0,{ry:i*Math.PI/2+Math.PI/4},()=>{const s=new T.Shape();s.absarc(0,0,1,-Math.PI*.23,Math.PI*.23,false);s.absarc(0,0,.62,Math.PI*.23,-Math.PI*.23,true);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:10});g.rotateX(-Math.PI/2);k.put(g,flag[i]!,0,.4,0);g.dispose();for(const e of [-1,1])k.pole(iron,Math.cos(e*.5)*.8,.2,Math.sin(e*.5)*.8,.032,.4)})
 })
 bench(k,-2.6,-2.75,1.5);
 // A stack of travelling cases that somebody will be back for.
 k.box(0xb5643f,-4.55,.24,-3,.92,.46,.4,{ry:.12});k.box(0x3f7a6a,-4.5,.64,-3.02,.72,.32,.36,{ry:-.1});k.box(0xe9b44a,-4.5,.87,-3.02,.4,.14,.28,{ry:.3});for(const s of [-1,1]){k.box(darkOak,-4.55+s*.26,.24,-2.79-s*.03,.07,.47,.02,{ry:.12});k.box(cream,-4.5+s*.2,.64,-2.83+s*.02,.05,.33,.02,{ry:-.1})};k.tube(darkOak,.022,[[-4.64,.81,-3.02],[-4.6,.9,-3.02],[-4.4,.9,-3.02],[-4.36,.81,-3.02]],5)
 for(const s of [-1,1])for(const x of [2.85,4.65]){k.pole(iron,s*x,2.2,-2.2,.012,.24);k.cone(0x3a7fc4,s*x,2.05,-2.2,.18,.12);glow.add(new T.SphereGeometry(.085,12,8),s*x,1.96,-2.2)}
})
