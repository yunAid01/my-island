// The mine mouth and its ore cart.
import * as T from 'three'
import {shape} from '../toys.ts'
import {joiner} from '../house-kit.ts'
import {litGlass} from '../window-glow.ts'
import {wallSign} from '../shop-room.ts'
import {block,carveOut,melt,sculpt,type Field} from '../soft-form.ts'
import {mix} from '../animal-crew.ts'
import {snow,wood,disc,gem} from './parts.ts'

// A crag that rises out of the lawn: rounded shoulders on three ledges, worn
// grooves down the sides, moss where it is flat and snow on the crown.
const stoneSkin=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
function crag(){
 const groove:Field=(x,y,z)=>.045*Math.sin(Math.atan2(z,x)*13+Math.sin(y*2.1)*1.4)*Math.min(1,Math.max(0,y))+.05*Math.sin(x*1.9+z*2.3+y*1.3)
 const mass=melt(.34,
  block(-.2,.75,-.35,3.75,.95,2.35,.6),block(.3,2.0,-.75,2.85,.75,1.75,.6),block(-.55,3.15,-1.0,1.75,.6,1.15,.55),
  block(0,1.5,1.25,1.95,1.55,.95,.4),block(-3.1,.7,.9,1.0,.8,1.15,.45,.2),block(3.1,.55,.75,.95,.7,1.1,.4,-.15),block(2.35,1.55,-.2,1.2,.6,1.35,.45))
 const worn:Field=(x,y,z)=>mass(x,y,z)+groove(x,y,z)
 const rock=carveOut(worn,block(0,.9,2.2,1.15,1.35,1.7,.12),.06)
 const flat=(x:number,y:number,z:number)=>{const e=.12;return (rock(x,y+e,z)-rock(x,y-e,z))/(2*e)}
 const paint=(x:number,y:number,z:number)=>{
  // Strata in two close greys, warmer towards the foot.
  const band=.5+.5*Math.sin(y*5.2+.8*Math.sin(x*1.1)+.6*Math.cos(z*1.3))
  let c=mix(0x938b99,0xb2a8ab,band*.8);c=mix(c,0xa08f80,Math.max(0,.75-y))
  const up=flat(x,y,z)
  return up>.55?mix(c,y>2.4?snow:0x86b562,(up-.55)*6):c
 }
 // The sculpting table is three and a half units wide, so it is made at a third.
 const n=3,small=(x:number,y:number,z:number)=>rock(x*n,y*n,z*n)/n
 const mesh=new T.Mesh(sculpt([{form:small,paint:(x,y,z)=>paint(x*n,y*n,z*n),cell:.046}]).scale(n,n,n),stoneSkin);mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
export function mine(g:T.Group){
 const rock=crag();rock.name='mine-crag';g.add(rock)
 const k=joiner(113),z=2.56
 // The mouth: darkness first, then posts, lintel and planks behind them.
 k.box(0x1d1a24,0,1.12,1.0,2.5,2.5,.3,undefined,0)
 for(const s of [-1,1]){
  k.box(wood,s*1.22,1.22,z,.34,2.62,.36,{rz:s*-.05});k.box(0x8f5a3b,s*1.2,1.2,z+.4,.26,2.4,.28,{rz:s*-.05});k.box(wood,s*.93,2.12,z+.06,.17,.8,.2,{rz:s*.78})
  k.stones(0x9b929c,s*1.68,0,z-.05,.62,1.0,.9,3,.34,0x4d4852);k.stones(0xa79ea5,s*2.12,0,z+.02,.42,.55,.7,2,.3,0x4d4852);k.box(0xb8b0b6,s*1.68,1.03,z-.05,.7,.1,.98);k.box(0xb8b0b6,s*2.14,.58,z+.02,.5,.09,.78)
 }
 k.box(0x8f5a3b,0,2.52,z+.06,3.35,.36,.46,{rz:.012});k.box(wood,0,2.8,z+.02,2.9,.22,.62);k.box(snow,0,2.95,z+.02,2.75,.1,.58)
 for(const x of [-1.22,1.22])k.ball(0x4c5259,x,2.52,z+.31,.055)
 // Rails run out of the dark to a buffer; the loaded cart waits on them.
 for(let i=0;i<10;i++)k.box(0x6d4a34,0,.05,z-1.2+i*.24,1.12,.07,.13,{ry:.04*Math.sin(i*2)},.1)
 for(const s of [-1,1])k.box(0x8a929b,s*.36,.12,z-.1,.06,.07,2.5)
 gem(k,0xb183e0,-2.95,.3,z-.25,.62,{},.25);gem(k,0xc79bee,-2.62,.2,z-.05,.42,{},-.3);gem(k,0x9a6bd0,-3.3,.2,z-.1,.4,{},.5)
 gem(k,0xe2506c,2.35,1.95,1.25,.4,{rx:.5},-.3);gem(k,0xf07f92,2.62,1.9,1.2,.27,{rx:.6},-.6);gem(k,0x77c9d8,-1.55,2.95,1.35,.36,{rx:.3},.25);gem(k,0x9ddbe6,-1.85,2.85,1.3,.24,{rx:.4},.6)
 for(const s of [-1,1]){k.pole(0x4a3b36,s*1.2,2.2,z+.62,.016,.3);k.cone(0x4a3b36,s*1.2,2.06,z+.62,.13,.12);k.pole(0x4a3b36,s*1.2,1.8,z+.62,.085,.035)}
 k.box(wood,0,2.6,z+.42,2.22,.58,.05)
 g.add(k.bake('mine-portal'))
 for(const s of [-1,1])litGlass(shape(g,disc,0xffcb55,s*1.2,1.92,z+.62,.078,.19,.078),0xffcb55,.3,1.5)
 const cart=oreCart(131);cart.position.set(3.1,.02,z+.55);cart.rotation.y=-.5;cart.scale.setScalar(.86);g.add(cart)
 wallSign(g,'반짝이 광산',2.1,.46,0,2.6,z+.46,['#6f4630','#e8b14a','#fff0cd'])
}
// Riveted tub on four spoked wheels, heaped with ore.
export function oreCart(seed:number){
 const k=joiner(seed),steel=0x6f7a86
 for(const s of [-1,1]){
  k.box(steel,s*.46,.66,0,.07,.62,1.24,{rz:-s*.16});k.box(steel,0,.66,s*.6,.94,.62,.07,{rx:s*.14})
  k.box(0xc97f42,s*.52,.98,0,.1,.09,1.42);k.box(0xc97f42,0,.98,s*.67,1.1,.09,.1)
  for(let i=-2;i<=2;i++)k.ball(0xc3ccd0,s*.515,.72,i*.25,.028)
  for(const e of [-1,1]){const w=new T.TorusGeometry(.17,.045,7,18);k.put(w,0x454b54,s*.36,.2,e*.36,{ry:Math.PI/2});w.dispose();for(let j=0;j<4;j++)k.pole(0x59616b,s*.36,.2,e*.36,.018,.32,{rx:j*Math.PI/4});k.ball(0x8a929b,s*.4,.2,e*.36,.05)}
  k.pole(0x59616b,0,.2,s*.36,.03,.74,{rz:Math.PI/2})
 }
 k.box(0x59616b,0,.38,0,.74,.07,1.1)
 const ore=[0x4a4751,0x5b5762,0xc98b5a,0x8f8a94,0xf2c65f,0x4a4751]
 for(let i=0;i<24;i++){const a=i*2.4,r=.075*Math.sqrt(i);k.box(ore[i%6]!,Math.cos(a)*r*.95,1.0+.16*(1-i/24)+.03*k.roll(),Math.sin(a)*r*1.45,.22,.18,.2,{rx:a,ry:a*1.3},.14)}
 gem(k,0xe2506c,.12,1.12,.16,.2,{ry:.4},.5)
 const m=k.bake('ore-cart');return m
}
