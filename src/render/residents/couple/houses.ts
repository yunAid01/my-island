import type * as T from 'three'
import {heart,plate,ring} from '../../furniture-sets/kit.ts'
import {archWindow,lamps} from '../../grand-station/kit.ts'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {wallSign} from '../../shops/shop-room.ts'
import {door,glass} from '../club/houses.ts'

type House=(k:Joiner,g:T.Group)=>void
const white=0xfff8ec,oak=0xb9814f
const flowers=(k:Joiner,box:number,colors:readonly number[],xs:readonly number[])=>{for(const x of xs){k.box(box,x,.84,1.5,1.05,.2,.28);for(let i=0;i<6;i++)k.ball(colors[i%colors.length]!,x-.42+i*.17,1.01+.04*(i%2),1.54,.09)}}
// Four small houses by the falls for the friends who are also played.
export const friendHouses:Record<'jiwon'|'yejin'|'hyoseon'|'hyerin',House>={
 // 지원: a fisherman's cabin under an upturned hull, with a wheel for a window.
 jiwon(k,g){
  const sea=0x55cede,deep=0x23788c,red=0xe35b44
  k.stones(0xb9c4c8,0,0,0,4.5,.28,3,1,.6,0x66757c);k.clapboard(sea,.28,2.35,2.1,1.3,9,0x379fb2)
  k.gable({line:[[0,1.75],[.8,1.62],[1.5,1.2],[2.05,.6],[2.4,-.1]],y:2.66,half:2.25,fill:white,wall:2.1,trim:oak,colors:[red,0xcb4c37,0xf07058],tile:'square',step:.3})
  k.tube(oak,.09,[[0,4.5,-2.4],[0,4.56,0],[0,4.5,2.2],[0,4.95,2.6]],8)
  ring(k,oak,.4,.055,0,3.5,2.3);for(let i=0;i<4;i++)k.pole(oak,0,3.5,2.3,.03,1.06,{rz:i*Math.PI/4});k.ball(0xffd04f,0,3.5,2.33,.1,.1,.05)
  door(k,deep,0,1.35,white,1);glass(k,g,white,-1.38,1.46,1.34,.86,.88);glass(k,g,white,1.38,1.46,1.34,.86,.88)
  // Rods leaning on the wall, a string of fish, a life ring and the catch.
  for(const s of [0,1]){k.tube(0x8a5a34,.025,[[2.15+s*.18,.05,1.7],[2.1+s*.22,1.6,1.55],[2.3+s*.2,2.7,1.5]],6);k.pole(0x3a4450,2.14+s*.18,.55,1.72,.06,.08,{rx:Math.PI/2})}
  for(let i=0;i<4;i++){const x=-1.95+i*.34;k.ball([0xff9b7a,0xffd04f,0x7fc7e6][i%3]!,x,2.18-.05*(i%2),1.62,.07,.16,.05);k.cone([0xff9b7a,0xffd04f,0x7fc7e6][i%3]!,x,1.98-.05*(i%2),1.62,.07,.1)};k.tube(white,.014,[[-2.15,2.42,1.6],[-1.45,2.34,1.64],[-.75,2.42,1.6]],4)
  for(let i=0;i<8;i++)ring(k,i%2?white:red,.24,.075,1.1,.52,1.62,{rz:i*Math.PI/4},Math.PI/4+.02)
  k.barrel(0x9a653f,0x5d646e,-1.55,1.95,.6);k.ball(0x5fb7c9,-1.55,.64,1.95,.15,.1,.24);k.crate(oak,-2.2,0,2.05,.46,.2)
  lamps(g,0xffe6ae,[[-.78,2,1.55],[.78,2,1.55]],.09,.35,1.7);wallSign(g,'지원이네',1.5,.42,0,2.74,2.34,['#fff8ec','#e35b44','#1f5a6b'])
 },
 // 예진: a drawing studio whose tower is a giant pencil.
 yejin(k,g){
  const cream=0xfff3d6,green=0xb3e579,deep=0x5f8f34,coral=0xff8a70
  k.stones(0xcfc2a8,0,0,0,4.5,.28,3,1,.6,0x80745c);k.clapboard(cream,.28,2.3,2.05,1.3,8,0xd9c79c)
  k.within(-.35,0,0,{},()=>k.gable({line:slope(2.2,1.75,6,.25),y:2.58,half:2.15,fill:cream,wall:1.7,trim:white,colors:[green,0x94cf58,0xc9ef9b],tile:'round',step:.3}))
  // The pencil stands at the corner: rubber, brass band, six sides, sharp tip.
  const x=1.75,z=.55;k.pole(0xffa3b0,x,.35,z,.52,.6);k.pole(0xd5dbe2,x,.78,z,.55,.26);for(let i=0;i<6;i++){const a=i*Math.PI/3;k.box(i%2?0xffc93c:0xffd95e,x+.42*Math.sin(a),2.45,z+.42*Math.cos(a),.5,3.1,.1,{ry:a})}
  k.cone(0xf2d3a2,x,4.5,z,.54,1);k.cone(coral,x,4.86,z,.2,.36)
  archWindow(k,g,x,1.75,z+.42,.44,.8,1,0xffe6ae,white)
  door(k,deep,-.5,1.35,white,1);glass(k,g,white,-1.62,1.46,1.34,.62,.88);glass(k,g,white,.72,1.46,1.34,.72,.88)
  // A round window ringed with every colour of her box.
  for(let i=0;i<9;i++){const a=i*.698;k.ball([coral,0xffd04f,green,0x6fb7e0,0x9a7fd0][i%5]!,-.35+.46*Math.sin(a),3.3+.46*Math.cos(a),2.2,.12,.12,.06)}k.ball(0xfff6d0,-.35,3.3,2.17,.36,.36,.05);k.ball(0x2a2430,-.47,3.34,2.22,.035,.055,.02);k.ball(0x2a2430,-.23,3.34,2.22,.035,.055,.02);k.tube(0x2a2430,.018,[[-.45,3.2,2.23],[-.35,3.14,2.24],[-.25,3.2,2.23]],5)
  // An easel on the grass with today's picture, and spilled paint.
  for(const s of [-1,1])k.tube(oak,.035,[[-2+s*.36,.03,2.35],[-2+s*.08,1.6,2]],6);k.within(-2,1.02,2.22,{rx:-.22},()=>{k.box(0xfffdf4,0,0,0,.84,.68,.05);k.ball(0x7ec8f0,0,.14,.03,.34,.13,.01);k.ball(green,0,-.16,.03,.34,.13,.01);k.ball(coral,.12,.06,.04,.09,.09,.01)})
  for(const [i,c] of [coral,0x6fb7e0,0xffd04f].entries())k.pole(c,.35+i*.4,.02,2.1+.24*(i%2),.17-.03*i,.03)
  lamps(g,0xffe6ae,[[-1.15,2,1.55],[.18,2,1.55]],.09,.35,1.7);wallSign(g,'예진이네',1.4,.4,-.5,2.5,2.24,['#fffdf4','#ff8a70','#5a7a34'])
 },
 // 효선: a princess's shell-pink cottage with a round tower and a sea flag.
 hyoseon(k,g){
  const pink=0xffd3e2,rose=0xf34d90,mint=0x9fe0d6
  k.stones(0xe3cfd6,0,0,0,4.5,.28,3,1,.6,0x93798a);k.clapboard(pink,.28,2.35,2.1,1.3,9,0xe4a3bd)
  k.within(.35,0,0,{},()=>k.gable({line:slope(2.2,1.8,6,.45),y:2.6,half:2.15,fill:pink,wall:1.7,trim:white,colors:[rose,0xdc3f80,0xff74ab],tile:'round',step:.28}))
  k.within(-1.7,0,.5,{},()=>{k.loft(0xffe6ef,[[.1,.8,.8],[.5,.72,.72],[3.5,.68,.68],[3.62,.84,.84],[3.8,.84,.84]],2);k.cone(rose,0,4.5,0,1,1.5);k.ball(0xffd04f,0,5.3,0,.09);k.pole(white,0,5.55,0,.02,.5);k.box(mint,.2,5.68,0,.38,.22,.03);for(let i=0;i<10;i++){const a=i*.628;k.ball(white,.86*Math.sin(a),3.66,.86*Math.cos(a),.12,.14,.12)}})
  archWindow(k,g,-1.7,2.2,1.19,.5,.8,1,0xffe6ae,white);archWindow(k,g,-1.7,.75,1.21,.46,.7,1,0xffe6ae,white)
  door(k,rose,.2,1.35,white,1);glass(k,g,white,1.55,1.48,1.34,.86,.92);flowers(k,white,[0xff8fb8,0xfff0a8,white],[1.55])
  // A scallop over the door and shells along the path.
  for(let i=0;i<7;i++){const a=(i-3)*.36;k.ball(i%2?0xffb1cc:white,.2+.3*Math.sin(a),3.14+.3*Math.cos(a),2.2,.09,.3,.06,{rz:-a})}
  for(const s of [-1,1])for(let i=0;i<3;i++)k.ball([0xffb1cc,mint,0xfff0a8][i]!,.2+s*.8,.08,1.95+i*.42,.13,.1,.13)
  k.pot(mint,0x4d9450,0xff6f9f,2.35,1.6,1.2);lamps(g,0xffd0e0,[[-.6,2,1.55],[.98,2,1.55]],.09,.35,1.7);wallSign(g,'효선이네',1.4,.4,.35,2.52,2.24,['#fffafc','#f34d90','#a02c60'])
 },
 // 혜린: a lime cottage with 시루's ears on the roof, yarn, and a small kennel.
 hyerin(k,g){
  const lime=0xdff2b0,green=0x9bd746,brown=0x6b4a35
  k.stones(0xc6cfae,0,0,0,4.5,.28,3,1,.6,0x737d5c);k.clapboard(lime,.28,2.3,2.05,1.3,8,0xb4cf7a)
  k.gable({line:slope(2.5,1.7,6,.3),y:2.58,half:2.2,fill:lime,wall:2.05,trim:white,colors:[green,0x82bf33,0xb7e573],tile:'round',step:.3})
  // The gable is a puppy: ears, eyes, a nose and a peach tongue.
  for(const s of [-1,1]){k.ball(brown,s*1.02,3.62,2.05,.3,.5,.14,{rz:s*.5});k.ball(0x1d1a20,s*.34,3.36,2.22,.08,.1,.04);k.ball(white,s*.34+.03,3.4,2.255,.025);k.ball(0xffa3a0,s*.62,3.16,2.2,.13,.07,.03)}
  k.ball(white,0,3.12,2.18,.34,.24,.07);k.ball(0x1d1a20,0,3.22,2.26,.11,.08,.05);k.ball(0xff8f8a,0,2.96,2.24,.09,.11,.03)
  door(k,brown,0,1.35,white,1);glass(k,g,white,-1.38,1.46,1.34,.86,.88);glass(k,g,white,1.38,1.46,1.34,.86,.88);flowers(k,brown,[0xffc09a,white,0xffe07a],[-1.38])
  // Kennel, a bone, and three balls of yarn with a loose end.
  k.within(1.85,0,2.1,{ry:-.25},()=>{k.box(0xffe9bf,0,.34,0,.86,.64,.8);for(const s of [-1,1])k.box(green,s*.25,.8,0,.66,.08,.96,{rz:-s*.72});k.ball(0x3a2a22,0,.3,.4,.22,.27,.03);plate(k,0xff8f8a,heart(.12),.03,0,.72,.42)})
  k.box(white,1.1,.05,2.65,.34,.07,.09,{ry:.4});for(const s of [-1,1])for(const e of [-1,1])k.ball(white,1.1+s*.16,.06,2.65-s*.07+e*.05,.06)
  for(const [i,c] of [0xff9f8a,0xffd04f,0x8fd3e8].entries()){k.ball(c,-2.05+i*.36,.19+(i===1?.0:.02),1.98+.12*(i%2),.19);ring(k,white,.185,.012,-2.05+i*.36,.2,1.98+.12*(i%2),{rx:.9+i,ry:i})}k.tube(0xff9f8a,.016,[[-2.1,.03,2.15],[-1.7,.03,2.5],[-1.2,.03,2.3],[-.95,.03,2.6]],5)
  lamps(g,0xf3ffc4,[[-.78,2,1.55],[.78,2,1.55]],.09,.35,1.7);wallSign(g,'혜린이네',1.4,.4,0,2.52,2.3,['#fffff0','#82bf33','#4c6b26'])
 }
}
