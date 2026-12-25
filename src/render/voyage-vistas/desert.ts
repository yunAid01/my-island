import * as T from 'three'
import {sin,cos,PI,tau,signs,honey,lemon,cream,wood,teal,gem,reed,platform,palm,type Part,type Builder,type Stop} from './geometry.ts'

function sand(p:Part){
 platform(p,0xb5522e,0xdc7135,0xffc15c)
 for(const s of signs)for(let i=0;i<3;i++)p.rock(i%2?0xe58236:0xffaf56,s*(4.13+i*.72),.63+i*.39,-.44*i,1.36,1.62+i*.41,1.4)
}
const well:Builder=(p,move)=>{
 sand(p)
 palm(p,-3,-.67,6.61,-1)
 p.lathe(0xba5633,.63,0,0,[[2.6,.1],[2.6,1.74],[2.71,1.85],[2.71,2.16],[2.05,2.16],[2.05,1.36]],12)
 p.orb(teal,.63,1.74,0,2.31,.24,2.31)
 for(const s of signs){
  p.box(wood,.63+s*2.11,3.51,0,.33,4.85,.37)
  p.ring(honey,.63+s*2.11,5.34,0,.33)
 }
 p.box(wood,.63,5.23,0,5.46,.26,.37)
 p.plate(0x1ca5a4,.63,5.51,0,2.36,[[-3.19,0],[-.22,1.95],[.22,1.95],[3.19,0]])
 const bucket=move('well bucket',.63,5.26,0,(o,t)=>o.rotation.z=.26*sin(t*1.41))
 bucket.beam(wood,.066,[0,0,0],[0,-2.01,0])
 bucket.add(reed,0xb65530,0,-2.12,0,.61,.85,.6)
 for(const y of [-1.74,-2.42])bucket.ring(honey,0,y,0,.62,PI/2)
}
const timer:Builder=(p,move)=>{
 sand(p)
 for(const s of signs){
  p.lathe(0xbf6334,3.46*s,0,0,[[1.12,0],[.83,.98],[.46,6.69],[.81,6.93],[.81,7.32],[.38,7.54],[0,8.61]],7)
  p.ring(teal,s*3.46,6.86,0,.87,PI/2)
 }
 p.box(wood,0,4.71,0,7.56,.29,.39)
 const glass=move('hourglass',0,4.71,.32,(o,t)=>{
  const cycle=(t+.62)/5.15
  o.rotation.z=PI*(Math.floor(cycle)+T.MathUtils.smootherstep(cycle%1,.64,.99))
 })
 for(const s of signs){
  glass.box(teal,0,2.41*s,0,4.29,.37,2.17)
  glass.box(honey,0,2.16*s,0,4.19,.2,2.16)
  glass.beam(wood,.113,[1.87*s,-2.22,.79],[1.87*s,2.22,.79])
 }
 glass.lathe(0xffb229,0,0,0,[[1.67,-2.06],[1.6,-1.58],[.23,-.11],[.23,.12],[1.62,1.58],[1.66,2.09]])
 glass.ring(cream,0,.02,0,.31,PI/2)
 for(const s of signs)glass.beam(lemon,.076,[-.27,s*.28,.21],[-.91,s*1.66,1.36])
}
const gate:Builder=(p,move)=>{
 sand(p)
 for(const s of signs){
  p.lathe(0xd96d3d,s*2.56,0,0,[[1.65,0],[1.26,4.17],[1.69,4.61],[1.61,5.02],[0,5.02]],7)
  for(const y of [1.31,4.14])p.ring(teal,2.56*s,y,0,1.37,PI/2)
  for(let i=0;i<4;i++)p.add(gem,i%2?teal:0x3388a4,(2.2+i*.72)*s,6.38+.27*i,0,.56,1.42,.44,-s*.74)
 }
 p.box(0xbc572a,0,5.12,0,9.79,.76,3.24)
 p.box(lemon,0,5.55,0,9.98,.25,3.31)
 p.ring(0x97362a,0,7.36,.29,2.21)
 const sun=move('meridian dial',0,7.36,.42,(o,t)=>o.rotation.z=.47*t)
 sun.orb(0xfb7126,0,0,0,1.33,1.33,.75)
 sun.orb(lemon,0,0,.45,.96,.96,.44)
 for(let i=0;i<12;i++){const a=tau*i/12;sun.add(gem,honey,1.57*sin(a),1.57*cos(a),0,.24,.57,.26,-a)}
}

export const desertStops:[Stop,Stop,Stop]=[['oasis well',well],['turning sands',timer],['winged sun gate',gate]]
