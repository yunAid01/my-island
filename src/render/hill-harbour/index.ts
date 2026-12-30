import * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import {gold,lamps,lathe,navy,trim,warm} from '../grand-station/kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import {group} from '../pets/toys.ts'
import {hillPort} from '../../world/shops/port-names.ts'
import {pier} from '../../world/cruise/pier.ts'
import {bench,headWalk,luggage,trunkWalk,tub,type Spot} from './pier.ts'
import {harbourLight,pavilion} from './crown.ts'
import {railing} from './masonry.ts'

// 언덕항구: a high brick pier from the old terminal out to two deep berths,
// in place of the railway. It is drawn in the terminal's frame.
export function hillHarbour(g:T.Group){
 const bulbs:Spot[]=[],part=(name:string,seed:number,build:(k:ReturnType<typeof joiner>)=>void)=>{const k=joiner(seed);build(k);g.add(k.bake(name))}
 part('harbour-trunk',851,k=>trunkWalk(k,bulbs))
 part('harbour-head',853,k=>headWalk(k,bulbs))
 const eye:Spot[]=[]
 part('harbour-crown',857,k=>{pavilion(k,bulbs);harbourLight(k,eye)})
 part('harbour-waiting',859,k=>k.within(0,0,pier.trunk.center,{},()=>{
  // The old train hall is a covered walk now, with seats and waiting trunks.
  for(const x of [-5.6,-1.8,2,5.8])bench(k,x,-1.1,0)
  luggage(k,-7.4,-.7);luggage(k,7.7,-.9,1.2);for(const x of [-3.7,.1,3.9])tub(k,x,-1.15)
  railing(k,-8.3,-2.2,1.55);railing(k,2.2,8.3,1.55)
 }))
 lamps(g,warm,bulbs,.2,.35,1.9)
 lamps(g,0xffe9a8,eye,.42,.7,2.4)
 // An arch over the start of the open walk carries the harbour's name.
 part('harbour-arch',863,k=>k.within(10,0,pier.trunk.center,{ry:Math.PI/2},()=>{
  for(const s of [-1,1]){lathe(k,navy,s*1.52,pier.floor,0,[[0,0],[.22,0],[.22,.3],[.12,.42],[.1,3.5],[.18,3.62],[0,3.66]],12);k.ball(gold,s*1.52,4.08,0,.16)}
  k.tube(navy,.06,[[-1.5,3.7,0],[-.8,4.55,0],[0,4.8,0],[.8,4.55,0],[1.5,3.7,0]]);k.box(trim,0,3.95,0,2.5,.78,.12)
 }))
 for(const s of [-1,1]){const sign=wallSign(g,hillPort,2.36,.66,10+s*.07,3.95,pier.trunk.center,['#33475c','#eab54c','#fff4d2']);sign.rotation.y=s*Math.PI/2}
 return {gates:[1,-1].map(side=>gangway(g,side))}
}
/** A short oak bridge to a ship's terrace; it is drawn up while the berth is empty. */
function gangway(g:T.Group,side:number){
 const hinge=group(g,pier.head.u+side*(pier.head.half-.05),pier.floor+.02,pier.gate.v),k=joiner(867+side)
 k.within(side*.88,.02,0,{},()=>{
  for(let i=0;i<6;i++)k.box(i%2?0xd3a06b:0xc9925c,(i-2.5)*.3,0,0,.28,.08,1.3)
  for(const e of [-1,1]){for(const x of [-.8,.8])k.pole(0xfffaf0,x,.5,e*.62,.035,1);k.box(0xc58a55,0,1,e*.62,1.8,.07,.08);k.box(0xfffaf0,0,.55,e*.62,1.7,.035,.035)}
 })
 hinge.add(k.bake('harbour-gangway'))
 return {side,lower:(down:number)=>{hinge.rotation.z=side*(1-down)*1.15}}
}
