import * as T from 'three'
import {harbourLamps,harbourTubs,harbourWalls} from '../../world/homestead/harbour-dress.js'
import {highlandLevel as y} from '../../world/homestead/highland.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {brick,cream,gold,lamps,lathe,navy,trim,warm} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {soot} from './masonry.ts'

const petals=[0xff8fae,0xffd55f,0xfff6ec],tones=[brick,0xc05f47,0xd67a5c,soot]
// Bricks laid one by one round a block, every other course by half a brick.
export function brickwork(k:Joiner,x:number,at:number,z:number,w:number,h:number,d:number){
 k.box(0xd9c3a0,x,at+h/2,z,w-.05,h,d-.05,undefined,0)
 const rows=Math.max(1,Math.round(h/.16)),tall=h/rows
 for(const [long,out,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)k.within(x,at,z,{ry},()=>{
  const n=Math.max(1,Math.round(long/.38)),size=long/n
  for(let j=0;j<rows;j++)for(let i=j%2?-.5:0;i<n;i++){
   const a=Math.max(0,i)*size,b=Math.min(n,i+1)*size
   k.box(tones[Math.floor(k.roll()**1.6*4)]!,(a+b)/2-long/2,(j+.5)*tall,out/2-.02,b-a-.025,tall-.025,.045,undefined,.06)
  }
 })
}
/** Brick and flowers along the way to the harbour; the ground stays as it is. */
export function harbourDress(home:T.Object3D){
 const g=group(home),k=joiner(881),bulbs:[number,number,number][]=[];g.name='harbour-dress';g.scale.set(1/span,1/rise,1/span)
 for(const [[a,b],[u]] of harbourWalls){
  const l=u-a,x=(a+u)/2
  brickwork(k,x,y-.05,b,l,.66,.5);k.box(cream,x,y+.65,b,l+.14,.09,.64)
  k.box(0x7d5a40,x,y+.76,b,l-.3,.16,.4);for(const s of [-1,1])k.box(trim,x,y+.79,b+s*.22,l-.2,.2,.07)
  const n=Math.round((l-.4)/.2);for(let i=0;i<n;i++){const q=a+.25+i*.2;k.ball(i%2?0x4f9b51:0x5fae58,q,y+.95,b+.07*(i%3-1),.15,.13,.16);k.ball(petals[i%3]!,q+.05,y+1.08+.03*(i%2),b+.1*((i*2)%3-1),.08)}
 }
 for(const [x,z] of harbourLamps){
  brickwork(k,x,y-.05,z,.52,.8,.52);k.box(cream,x,y+.79,z,.64,.1,.64)
  lathe(k,navy,x,y+.83,z,[[0,0],[.13,0],[.13,.1],[.05,.24],[.04,1.6],[.12,1.72],[0,1.76]],10)
  k.pole(0x2f8f86,x,y+2.86,z,.16,.05);k.cone(0x2f8f86,x,y+3.07,z,.25,.22);k.ball(gold,x,y+3.2,z,.06);bulbs.push([x,y+2.7,z])
 }
 for(const [x,z] of harbourTubs){
  lathe(k,brick,x,y,z,[[0,0],[.55,0],[.62,.5],[0,.5]],18);lathe(k,cream,x,y+.46,z,[[.5,0],[.7,0],[.7,.12],[.5,.12]],18);k.pole(0x7d5a40,x,y+.53,z,.5,.06)
  k.pole(0x8a5a3a,x,y+1,z,.06,1);k.ball(0x4f9b51,x,y+1.75,z,.62);k.ball(0x5fae58,x,y+2.4,z,.4)
  for(let i=0;i<9;i++)k.ball(petals[i%3]!,x+.4*Math.cos(i*.7),y+.66,z+.4*Math.sin(i*.7),.1)
 }
 g.add(k.bake('harbour-dress-brick'));lamps(g,warm,bulbs,.17,.4,1.9)
}
