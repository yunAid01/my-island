import * as T from 'three'
import {fishMarketSite} from '../../world/fishing/market/fish-market.ts'
import {marketWell,orchardStall,produceSite} from '../../world/farming/produce-market.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {joiner,slope,type Joiner} from '../parts/house-kit.ts'
import {lamps} from '../grand-station/kit.ts'
import {group} from '../pets/toys.ts'
import {orchardStallHouse} from './orchard.ts'
import {fishHall} from './fish.ts'
import {produceHall} from './produce.ts'

type Spot={x:number,z:number}
export function placed(home:T.Object3D,{x,z}:Spot,name:string,seed:number,build:(k:Joiner,g:T.Group)=>void){
 const g=group(home,x/span,0,z/span),k=joiner(seed);g.scale.set(1/span,1/rise,1/span);g.name=name
 build(k,g);g.add(k.bake(name+'-paint'))
 return g
}
// Room to stroll between the two halls: paving, a roofed well and benches.
function square(k:Joiner,g:T.Group){
 k.within(0,.0,.2,{},()=>{
  for(let j=0;j<5;j++){const r=1.1+j*.36,n=Math.round(r*7);for(let i=0;i<n;i++){const a=(i+(j%2)/2)/n*Math.PI*2;k.box([0xe6d1ab,0xd9b98e,0xf0dfbd][(i+j)%3]!,r*Math.sin(a),.02,r*Math.cos(a),Math.PI*2*r/n-.04,.05,.33,{ry:a},.05)}}
 })
 k.within(0,0,0,{},()=>{
  for(let j=0;j<3;j++)for(let i=0;i<11;i++){const a=(i+(j%2)/2)/11*Math.PI*2;k.box(0xb9b2a6,.6*Math.sin(a),.12+j*.21,.6*Math.cos(a),.35,.2,.22,{ry:a},.12)}
  k.pole(0x63b7cf,0,.5,0,.5,.04)
  for(const s of [-1,1])k.box(0x8a5a3a,s*.62,1.3,0,.13,1.6,.13)
  k.pole(0x8a5a3a,0,1.62,0,.06,1.3,{rz:Math.PI/2});k.pole(0xd9c08c,0,1.28,0,.018,.66)
  k.barrel(0xb57f4b,0x5a666a,0,0,.3)
  k.gable({line:slope(.92,.62,3,.2),y:1.98,half:.95,fill:0xf6ead0,wall:.72,trim:0xe9c98f,colors:[0xd8684e,0xc65a42,0xe57d62],tile:'round',step:.28})
 })
 for(const s of [-1,1])k.within(s*1.25,0,-2.35,{ry:-s*.35},()=>{k.box(0xb57f4b,0,.42,0,1.2,.08,.4);k.box(0xb57f4b,0,.74,-.2,1.2,.26,.06,{rx:-.15});for(const e of [-1,1])k.box(0x4a5a5e,e*.45,.2,0,.08,.42,.36)})
 for(const s of [-1,1])k.pot(0xc9784e,0x4d9450,s<0?0x7ec3ea:0xffc55f,s*1.35,2.6,1.4)
}
export function marketSquare(home:T.Object3D){
 placed(home,fishMarketSite,'fish-market-hall',241,fishHall)
 placed(home,produceSite,'produce-market-hall',251,produceHall)
 placed(home,orchardStall,'orchard-market-hall',263,orchardStallHouse)
 const g=placed(home,marketWell,'market-square',257,square)
 // Lights hang from roof to roof across the open middle.
 for(const [j,c] of [0xffd58a,0xff9f7d,0x9fe0d0].entries())lamps(g,c,Array.from({length:18},(_,i)=>i).filter(i=>i%3===j).map(i=>{const u=i/17*2-1;return [u*2.1,3.05-.75*(1-u*u),1+.12*Math.sin(i)] as const}),.07,.4,1.7)
}
