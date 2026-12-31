import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {cream,gold,lathe,navy,trim} from '../grand-station/kit.ts'
import {pier} from '../../world/cruise/pier.ts'
import {planks,railing,span} from './masonry.ts'

export type Spot=[x:number,y:number,z:number]
const {trunk,head,gate,floor}=pier,PI=Math.PI
// The garden gate at the end of the brick branch, between two capped posts.
const gateFrom=8.75,gateTo=10.5
// The walk along the cliff top and out over the beach: solid ground first,
// then two brick spans where the hill falls away.
export function trunkWalk(k:Joiner,bulbs:Spot[]){
 const {from,to,center:v,half}=trunk
 k.within(0,0,v,{},()=>{
  planks(k,from,to,half)
  for(const s of [-1,1])railing(k,s>0?gateTo:from+17.2,to-1.6,s*(half-.1))
  railing(k,from+.2,from+17,-half+.1)
  k.within(from+.12,0,0,{ry:PI/2},()=>railing(k,-half+.1,half-.1,0))
  for(const x of [gateFrom,gateTo]){k.box(cream,x,.75,half-.05,.34,1.6,.34);k.box(trim,x,1.6,half-.05,.46,.12,.46);lathe(k,gold,x,1.66,half-.05,[[0,0],[.13,.02],[.17,.16],[.06,.3],[0,.42]],10)}
  k.box(trim,(gateFrom+gateTo)/2,.06,half+.32,1.5,.2,.5)
  for(const [i,w] of [5.6,5.6].entries())k.within(46.7+(i+.5)*w,0,0,{},()=>span(k,w,half,1.95,-3.4))
  for(let x=12,i=0;x<to-3;x+=8.6,i++)lantern(k,bulbs,x,(i%2?1:-1)*(half-.1))
 })
}
/** A swan-necked iron lamp with a glass globe. */
export function lantern(k:Joiner,bulbs:Spot[],x:number,z:number,y:number=floor,abs:Spot=[0,0,trunk.center]){
 lathe(k,navy,x,y,z,[[0,0],[.2,0],[.2,.16],[.09,.3],[.055,.6],[.05,3],[.11,3.1],[0,3.14]],10)
 const e=z<0?1:-1
 k.tube(navy,.035,[[x,y+3,z],[x,y+3.42,z+e*.12],[x,y+3.5,z+e*.45],[x,y+3.3,z+e*.68]])
 k.cone(0x2f8f86,x,y+3.24,z+e*.68,.27,.2);k.ball(gold,x,y+3.38,z+e*.68,.06)
 bulbs.push([abs[0]+x,abs[1]+y+3.02,abs[2]+z+e*.68])
}
// The long finger between the two berths, on six tall spans.
export function headWalk(k:Joiner,bulbs:Spot[]){
 const length=head.from-head.to,mid=(head.from+head.to)/2,n=6,w=length/n
 // Turned so that local +x runs west along the finger.
 k.within(head.u,0,mid,{ry:PI/2},()=>{
  const at=(v:number)=>-(v-mid),g=at(gate.v)
  planks(k,-length/2,length/2,head.half)
  for(let i=0;i<n;i++)k.within(-length/2+(i+.5)*w,0,0,{},()=>span(k,w,head.half-.12,3.05,-4.5))
  for(const s of [-1,1]){
   const z=s*(head.half-.1)
   railing(k,-length/2+5.6,g-gate.half,z);railing(k,g+gate.half,length/2-1.2,z)
   for(const e of [-1,1]){const x=g+e*(gate.half+.12);k.box(cream,x,floor+.8,z,.34,1.6,.34);k.box(trim,x,floor+1.64,z,.46,.12,.46);lathe(k,gold,x,floor+1.7,z,[[0,0],[.13,.02],[.17,.16],[.06,.3],[0,.42]],10)}
  }
  for(let i=0;i<5;i++){
   const x=-length/2+9.2+i*8.6,z=(i%2?1:-1)*(head.half-.1);if(Math.abs(x-g)<1.6)continue
   lantern(k,[],x,z);bulbs.push([head.u+(z<0?z+.68:z-.68),floor+3.02,mid-x])
  }
  // The waiting benches face the berth of the round-the-island ships.
  for(const x of [-14.4,-16.4,-18.4])bench(k,at(x),.1,0)
  // Bollards with coils of rope, luggage and flower tubs for company.
  for(const x of [-15.5,-9,3,11,19])for(const s of [-1,1]){lathe(k,0x39424d,x,floor,s*1.62,[[0,0],[.2,0],[.14,.1],[.13,.34],[.23,.42],[0,.48]],12);k.put(coil,0xe6d3a4,x+.55,floor+.06,s*1.58,{rx:PI/2})}
  luggage(k,g-3,-1.35);luggage(k,g+3.4,1.3,1.6);bench(k,-3.2,-1.6,0);bench(k,15,1.6,PI);bench(k,7,-1.6,0)
  for(const [x,z] of [[-6,1.55],[5,1.55],[13,-1.55],[21,1.5]] as const)tub(k,x,z)
 })
}
const coil=new T.TorusGeometry(.2,.06,5,14)
export function bench(k:Joiner,x:number,z:number,ry:number){
 k.within(x,floor,z,{ry},()=>{
  for(let i=0;i<3;i++)k.box(0xd59d64,0,.45,.02+i*.16,1.7,.06,.13);for(let i=0;i<2;i++)k.box(0xe5b57d,0,.66+i*.2,-.1-.03*i,1.7,.15,.05)
  for(const e of [-1,1]){k.box(navy,e*.7,.22,.18,.07,.44,.42);k.box(navy,e*.7,.66,-.14,.06,.5,.06)}
 })
}
export function tub(k:Joiner,x:number,z:number){
 lathe(k,0x2f8f86,x,floor,z,[[0,0],[.26,0],[.34,.42],[.38,.48],[0,.46]],12)
 for(let i=0;i<8;i++)k.ball(i%2?0x4f9b51:[0xff8fae,0xffd55f,0xfff6ec][i%3]!,x+.2*Math.cos(i*.8),floor+.58+.06*(i%3),z+.2*Math.sin(i*.8),i%2?.17:.12)
}
export function luggage(k:Joiner,x:number,z:number,ry=0){
 k.within(x,floor,z,{ry},()=>{
  for(const [c,y,w,h,d,t] of [[0x9a5f3d,.24,.95,.48,.55,.1],[0x2f7f86,.63,.78,.32,.46,-.2],[0xd9a441,.9,.5,.22,.36,.3]] as const)k.within(0,y,0,{ry:t},()=>{k.box(c,0,0,0,w,h,d);for(const e of [-1,1])k.box(0xf0dcae,e*w*.3,0,0,.07,h+.02,d+.02);k.box(gold,0,h*.1,d/2+.02,.12,.09,.04)})
  k.within(.95,.2,.1,{ry:.5},()=>{k.box(0xc9503f,0,0,0,.6,.4,.4);k.box(0xf0dcae,0,.02,0,.62,.07,.42)})
 })
}
