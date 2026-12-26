import type * as T from 'three'
import type {NewcomerId} from '../../../world/residents/club/people.ts'
import {joiner} from '../../house-kit.ts'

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
 }else{
  // Her little bar: a counter, mugs, a jug, and a shelf of colourful syrups.
  k.box(0x4a8a96,-.1,.5,.2,2.4,1,.5);k.box(0xffe0ee,-.1,1.04,.2,2.6,.09,.66);for(let i=0;i<7;i++)k.box(i%2?0x3b7683:0x62a3ae,-1.12+i*.34,.5,.46,.28,.82,.03)
  for(const x of [-.8,-.4,.35]){k.pole(0xffd04f,x,1.22,.2,.09,.24);k.ball(0xffffff,x,1.36,.2,.105,.06,.105);k.box(0xe6f0f0,x+.13,1.22,.2,.05,.16,.03)}
  k.pole(0xbfe6ea,.8,1.27,.15,.13,.36);k.box(0x9a6540,0,1.75,-.72,2.5,.07,.28);for(let i=0;i<8;i++){const c=[0xff6f9f,0xffd04f,0x7cc96b,0x9f86e0][i%4]!;k.pole(c,-1.05+i*.3,1.95,-.72,.08,.34);k.pole(c,-1.05+i*.3,2.17,-.72,.035,.14)}
  k.cone(0xffe23c,1.1,2.72,-.72,.14,.32);k.cone(0xffe23c,1.1,2.4,-.72,.14,.32,{rx:Math.PI})
 }
 root.add(k.bake('club-hobby'))
}
