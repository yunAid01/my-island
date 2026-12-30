import type {Joiner} from '../parts/house-kit.ts'
import {coin,gold,snow,windowFrame} from './parts.ts'

// Lower ledger offices frame the central pediment. All the stone, sashes,
// gilding and roof courses share the main hall's single baked mesh.
export function exchangeWings(k:Joiner,stone:number,trim:number){
 const teal=0x226954,cap=0xffebc9,buff=0xc8a87d
 for(const side of [-1,1]){
  const x=side*3.69
  k.stones(0xbfae90,x,0,-.1,2.15,.34,3.78,2,.53,0x7d6d58)
  k.box(stone,x,1.36,-.1,1.96,2.08,3.34)
  for(const [y,w,h,d,c] of [[.42,2.05,.16,3.47,buff],[.55,2,.1,3.4,trim],[2.32,2,.17,3.48,trim],[2.45,2.15,.1,3.62,cap]] as const)
   k.box(c,x,y,-.1,w,h,d)
  // Hipped green roofs tuck under the main eaves, with a gold drip edge.
  k.box(gold,x,2.49,-.1,2.29,.055,3.78)
  for(let j=0;j<6;j++)k.box(j%2?teal:0x317d69,x,2.56+j*.089,-.1,2.32-.24*j,.113,3.8-j*.26)
  k.box(snow,x,3.062,-.1,1.18,.115,2.56,undefined,.05)
  for(const face of [-1,1])k.within(x,0,-.1+face*1.67,{ry:face<0?Math.PI:0},()=>{
   for(const s of [-1,1]){
    k.box(trim,s*.805,1.44,.045,.175,1.7,.16)
    for(const y of [.66,2.21])k.box(cap,s*.805,y,.055,.26,.14,.22)
   }
   k.box(teal,0,1.39,.04,1.23,1.34,.1)
   k.box(0xa6cdd0,0,1.39,.105,1.08,1.17,.035)
   windowFrame(k,cap,0,1.39,.14,1.08,1.17,2)
   k.box(teal,0,2.19,.105,1.3,.23,.12)
   coin(k,0,2.19,.185,.137)
   k.box(buff,0,.67,.12,1.51,.17,.28)
  })
  k.within(side*4.67,0,-.1,{ry:side*Math.PI/2},()=>{
   for(const a of [-.78,.78]){
    k.box(0x8fb5b0,a,1.42,.018,.9,1.17,.06)
    windowFrame(k,teal,a,1.42,.073,.9,1.17)
   }
  })
 }
}
