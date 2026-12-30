import * as T from 'three'
import {railJoiner,panes,turned,cut,roundHead} from '../../island-rail/parts.ts'
import {millShape} from '../../../world/build/rides.ts'
import {moving} from './moving.ts'

const white=0xfff4e0,red=0xd9604a,oak=0xa8754a,dark=0x7c523a,cloth=0xfff9ec,green=0x5b9a72
const {hub,out,sail}=millShape
export function millModel(){
 const k=railJoiner(1061),root=new T.Group(),glow=panes(),wide=(y:number)=>1.5-.095*y
 turned(k,0xc9bca6,0,0,0,[[1.66,-.5],[1.66,.32],[1.56,.42],[0,.42]],10);turned(k,white,0,0,0,[[wide(.4),.4],[wide(2.5),2.5],[wide(5),5]],10)
 for(const y of [2.45,4.86])turned(k,oak,0,0,0,[[wide(y)+.02,y-.07],[wide(y)+.09,y-.05],[wide(y)+.09,y+.05],[wide(y)+.02,y+.07]],10)
 // Timbers up every corner of the ten sides.
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.tube(oak,.05,[[wide(.4)*Math.sin(a),.4,wide(.4)*Math.cos(a)],[wide(4.9)*Math.sin(a),4.9,wide(4.9)*Math.cos(a)]],5)}
 turned(k,red,0,0,0,[[1.2,4.9],[1.32,4.94],[1.22,5.3],[.98,5.95],[.55,6.5],[.08,6.78],[0,6.8]],20);turned(k,0xb94b3a,0,0,0,[[1.21,5.31],[1.25,5.34],[1.18,5.4]],20);k.ball(0xf0b94a,0,6.88,0,.12)
 k.box(oak,0,hub-.02,1.05,.62,.62,.5);k.pole(dark,0,hub,out/2+.55,.11,out-.3,{rx:Math.PI/2})
 k.within(0,.42,wide(.9)+.0,{rx:-.06},()=>{k.box(oak,0,.86,.02,1.02,1.78,.1);k.box(green,0,.83,.06,.82,1.62,.08);k.box(0x4a8061,0,.45,.11,.6,.6,.03);k.ball(0xf0b94a,.28,.8,.13,.045);glow.box(0,1.67,1.51,.46,.34,.03)})
 for(const [a,y] of [[0,3.35],[Math.PI/2,3.3],[-Math.PI/2,3.3],[Math.PI,1.7],[Math.PI,3.5]] as const){
  const d=wide(y)*.97;k.within(d*Math.sin(a),y-.4,d*Math.cos(a),{ry:a},()=>{cut(k,oak,roundHead(.68,.92),-.05,.12);k.box(oak,0,-.03,.1,.78,.09,.2);for(const s of [-1,0,1])k.ball([0xef8171,0xf6c14f,0xf2a0b8][s+1]!,s*.22,.08,.13,.1,.09,.08)})
  glow.flat(roundHead(.5,.74),d*Math.sin(a)+.085*Math.sin(a),y-.31,d*Math.cos(a)+.085*Math.cos(a),a)
 }
 // The bench in front, its back to the wall.
 for(const s of [-1,1]){k.box(dark,s*.85,.2,2.2,.1,.6,.44)}k.box(0xd9a56e,0,.47,2.2,2,.07,.5);for(const y of [.72,.94])k.box(0xd9a56e,0,y,1.95,2,.14,.06,{rx:-.1});for(const s of [-1,1])k.box(dark,s*.85,.72,1.93,.08,.6,.07,{rx:-.1})
 for(const s of [-1,1]){k.pot(0xe7a67e,0x5b9a55,s<0?0xffd36a:0xff9fb0,s*1.35,2.1,1.15)}
 root.add(k.bake('isle-work-mill',true));glow.light(root,0xffd98f,.12,1.2)
 const w=railJoiner(1063)
 turned(w,red,0,0,0,[[0,-.2],[.24,-.2],[.24,.1],[.1,.24],[0,.25]],16,{rx:Math.PI/2})
 for(let i=0;i<4;i++)w.within(0,0,0,{rz:i*Math.PI/2+.4},()=>{
  w.box(dark,0,sail/2,0,.12,sail,.1);const l=sail-.65,m=.65+l/2
  w.box(cloth,.36,m,.0,.56,l,.03,{ry:.12},0);w.box(oak,.66,m,-.03,.06,l+.06,.06);for(let j=0;j<6;j++)w.box(oak,.34,.66+j*l/5,.02,.68,.05,.05);w.box(red,.36,sail-.22,.022,.55,.22,.03,{ry:.12},0)
 })
 root.add(moving('sails',0,w.bake('isle-mill-sails',true)));return root
}
