import type * as T from 'three'
import type {NewcomerId} from '../../../world/residents/club/people.ts'
import {joiner} from '../../parts/house-kit.ts'
import {heart,plate,ring} from '../../furniture-sets/kit.ts'

// What fills the hobby corner of each new home, about 3 m wide and 1.7 deep.
export function clubHobby(root:T.Group,id:NewcomerId){
 const k=joiner(401+id.length)
 if(id==='beomjin'){
  // A running machine facing a wall of medals.
  k.box(0x2b2d38,-.5,.16,.1,1,.2,1.5);k.box(0x5a5f73,-.5,.27,.14,.76,.04,1.4);for(const s of [-1,1]){k.box(0x9aa0ad,-.5+s*.46,.7,-.5,.06,1.1,.08);k.box(0x9aa0ad,-.5+s*.46,1.05,-.2,.06,.06,.6)}
  k.box(0x0d6a3c,-.5,1.3,-.55,1,.36,.1,{rx:-.3});k.box(0x9fe8c4,-.5,1.32,-.49,.6,.2,.04,{rx:-.3})
  k.box(0x45475a,.95,1.35,-.74,1.1,1.5,.08);for(let i=0;i<6;i++){const x=.6+(i%3)*.35,y=1.72-(i/3|0)*.7;k.box([0xe8574f,0x3f7fd0,0xffffff][i%3]!,x,y,-.68,.08,.36,.02);k.pole([0xffd04f,0xd5dae2,0xd29a62][(i+1)%3]!,x,y-.26,-.67,.11,.03,{rx:Math.PI/2})}
  for(const [i,c] of [0xe8574f,0x3f7fd0].entries()){const x=.7+i*.5;k.pole(0x9aa0ad,x,.14,.35,.035,.36,{rz:Math.PI/2});for(const s of [-1,1])k.pole(c,x+s*.17,.14,.35,.13,.1,{rz:Math.PI/2})}
 }else if(id==='taeyoung'){
  // An enormous bean bag, a blanket, and medals with one honoured spoon.
  k.ball(0x8a5c2c,-.45,.34,.1,.86,.42,.72);k.ball(0x9b6b36,-.45,.72,-.3,.72,.5,.38);k.ball(0xfff1d8,-.45,.92,-.02,.34,.15,.16);k.box(0xe8745c,-.1,.62,.42,.62,.08,.5,{rx:.35,rz:-.2})
  k.box(0xb98a5a,.95,1.5,-.76,1,.8,.08);k.box(0xfff1d8,.95,1.5,-.71,.86,.66,.03)
  for(const [x,c] of [[.66,0xffd04f],[1.24,0xd29a62]] as const){k.box(0x3f7fd0,x,1.64,-.68,.07,.26,.02);k.pole(c,x,1.44,-.67,.1,.03,{rx:Math.PI/2})}
  k.ball(0xc8ced8,.95,1.67,-.67,.075,.1,.03);k.box(0xc8ced8,.95,1.42,-.67,.035,.44,.03)
  k.box(0xb98a5a,.95,.4,-.35,.7,.08,.6);for(const s of [-1,1])k.box(0x8a5c2c,.95+s*.28,.2,-.35,.07,.4,.5);k.pole(0xf6e7c9,.95,.56,-.35,.16,.22)
  // Decorative whisky collection below the medals, no consumable or economy.
  k.box(0xa16f3a,.95,.83,-.66,1.03,.09,.29);k.box(0x634c3a,.95,.63,-.76,1.02,.3,.07)
  for(const [j,x] of [.64,.95,1.26].entries()){
   const amber=[0xb97b32,0x95602b,0x76512c][j]!
   k.box(amber,x,1.00,-.65,.17,.27,.15,undefined,.05);k.pole(amber,x,1.16,-.65,.045,.10)
   k.pole(0xd7c7a2,x,1.22,-.65,.055,.07);k.box(0xffefcf,x,1.01,-.56,.115,.12,.02)
  }
 }else if(id==='seoyeon'){
  // A dressing table with a heart mirror, and running shoes in a row.
  k.box(0xffffff,-.35,.68,.05,1.7,.1,.66);for(const s of [-1,1])k.box(0x2f63f0,-.35+s*.7,.34,.05,.2,.62,.56)
  plate(k,0x2f63f0,heart(.62),.06,-.35,1.5,-.42);plate(k,0xd8f2fb,heart(.5),.05,-.35,1.5,-.38)
  for(const [i,c] of [0xff8fab,0xaef2fb,0xffd04f].entries()){k.pole(c,-.95+i*.2,.83,.1,.055,.2);k.ball(0xffffff,-.95+i*.2,.96,.1,.04)}ring(k,0xaef2fb,.1,.03,.1,.76,.12,{rx:Math.PI/2})
  k.pole(0x2f63f0,-.35,.24,.72,.3,.46);k.ball(0xaef2fb,-.35,.5,.72,.32,.1,.32)
  for(let j=0;j<3;j++){k.box(0xc99a6a,1.05,.3+j*.5,-.5,1,.06,.44);for(let i=0;i<3;i++){const x=.75+i*.3,c=[0xf35b8e,0x2f63f0,0xffd04f][(i+j)%3]!;k.box(0xffffff,x,.36+j*.5,-.44,.17,.05,.36);k.ball(c,x,.43+j*.5,-.47,.085,.08,.17)}}
  for(const s of [-1,1])k.box(0xc99a6a,1.05+s*.5,.72,-.5,.06,1.44,.44)
 }else if(id==='jiwon'){
  // Rods on the wall, an empty frame for the one that got away, a tackle chest.
  k.box(0x1f5a6b,-.55,1.5,-.76,1.5,1.3,.07);for(let i=0;i<3;i++){k.tube(0xc08a52,.022,[[-1.1+i*.4,.95,-.68],[-.95+i*.4,1.6,-.68],[-.72+i*.4,2.1,-.66]],6);k.ball(0xffd04f,-1.08+i*.4,1.12,-.64,.05)}
  k.box(0xc08a52,.85,1.6,-.76,.95,.8,.07);k.box(0xfff6e2,.85,1.6,-.72,.78,.63,.04)
  k.box(0x2f9fb5,-.5,.3,.05,1.2,.5,.6);k.box(0xffe0a8,-.5,.58,.05,1.26,.1,.66);k.ball(0xffd04f,-.5,.44,.37,.06)
  k.barrel(0x9a653f,0x5d646e,.7,.1,.62);k.ball(0x5fb7c9,.7,.68,.1,.17,.12,.26);k.ball(0x5fb7c9,.7,.78,.3,.05,.16,.1)
 }else if(id==='yejin'){
  // An easel with a half-finished friend, pots of pencils, portraits all over.
  for(const s of [-1,1])k.tube(0xc08a52,.04,[[-.5+s*.45,.03,.25],[-.5+s*.1,1.9,-.3]],6);k.tube(0xc08a52,.04,[[-.5,.03,-.6],[-.5,1.9,-.3]],6);k.box(0xc08a52,-.5,.8,.06,1.1,.06,.14)
  k.within(-.5,1.35,-.08,{rx:-.28},()=>{k.box(0xfffdf4,0,0,0,1.05,.95,.05);k.ball(0xffdeb6,0,.02,.03,.28,.27,.02);k.ball(0x3a2c28,0,.2,.035,.3,.16,.02);for(const s of [-1,1])k.ball(0x17151a,s*.1,-.01,.05,.03,.045,.01);k.ball(0xff8a70,0,-.12,.05,.05,.02,.01)})
  for(const [i,c] of [0xff8a70,0x8cc152,0x6fb7e0].entries()){k.box(0xffffff,.65+(i%2)*.55,2-(i/2|0)*.62,-.76,.42,.5,.05);k.ball(0xffdeb6,.65+(i%2)*.55,2-(i/2|0)*.62,-.72,.13,.14,.02);k.ball(c,.65+(i%2)*.55,2.1-(i/2|0)*.62,-.715,.14,.07,.02)}
  k.box(0xc99a6a,.95,.7,.05,1,.07,.6);for(const s of [-1,1])k.box(0xc99a6a,.95+s*.42,.35,.05,.07,.7,.5);k.pole(0xffffff,.8,.85,.05,.13,.24);for(let i=0;i<5;i++)k.pole([0xff8a70,0xffd04f,0x8cc152,0x6fb7e0,0x9a7fd0][i]!,.72+i*.04,1.08,.05+.03*(i%2),.018,.36,{rz:(2-i)*.1})
 }else{
  // Her little bar: a counter, mugs, a jug, and a shelf of colourful syrups.
  k.box(0x4a8a96,-.1,.5,.2,2.4,1,.5);k.box(0xffe0ee,-.1,1.04,.2,2.6,.09,.66);for(let i=0;i<7;i++)k.box(i%2?0x3b7683:0x62a3ae,-1.12+i*.34,.5,.46,.28,.82,.03)
  for(const x of [-.8,-.4,.35]){k.pole(0xffd04f,x,1.22,.2,.09,.24);k.ball(0xffffff,x,1.36,.2,.105,.06,.105);k.box(0xe6f0f0,x+.13,1.22,.2,.05,.16,.03)}
  k.pole(0xbfe6ea,.8,1.27,.15,.13,.36);k.box(0x9a6540,0,1.75,-.72,2.5,.07,.28);for(let i=0;i<8;i++){const c=[0xff6f9f,0xffd04f,0x7cc96b,0x9f86e0][i%4]!;k.pole(c,-1.05+i*.3,1.95,-.72,.08,.34);k.pole(c,-1.05+i*.3,2.17,-.72,.035,.14)}
  k.cone(0xffe23c,1.1,2.72,-.72,.14,.32);k.cone(0xffe23c,1.1,2.4,-.72,.14,.32,{rx:Math.PI})
 }
 root.add(k.bake('club-hobby'))
}
