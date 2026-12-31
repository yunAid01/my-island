import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,PI} from '../../sky/landmarks/mason.ts'
import {blossom,rosette,vine} from '../../sky/landmarks/greenery.ts'
import {bracing,edge,fittings,foot,free,planking,railing,stallFloor,type Dock,type Side,type Timber} from './frame.ts'

// 아마존섬: peeled logs, bamboo rails and lashings; the jungle climbs back on.
const wood:Timber={boards:[0xb98352,0xa87246,0xc79463,0x9a6a42],beam:0x7a5234,trim:0x8a5b38,nail:0x4f3423,cap:.22}
const log=0x8a5b38,cut=0xd8b07c,rope=0xd9b979,cane=0xb9b04e,joint=0x8c8a3a,leaves=[0x4f9f3f,0x6cbf4b,0x3a8a3c]
export function amazonDock(k:Mason,d:Dock){
 planking(k,d,wood);bracing(k,d,wood.beam,.065)
 const pile=(x:number,z:number)=>{const low=foot(d,x,z);k.post(log,x,low,z,.19,.16,-low-.14,9)}
 stallFloor(k,d,wood,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.6,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,h=last?1.75:1
  k.post(log,x,-.5,z,.15,.125,.5+h,9);k.orb(cut,x,h,z,[.125,.035,.125],9)
  for(const y of [.72,.79,.3])k.ring(rope,x,y,z,.145,.034,{rx:PI/2},10)
  if(last)basket(k,x,h,z,s)
  if(i%2===0){rosette(k,leaves,x+s*.24,foot(d,x+s*.3,z)<-1.5?-.1:-.25,z+.1,{count:6,long:.62,wide:.14,droop:.6,lift:.55,steps:3})}
  if(i===1||last)vine(k,0x4c6b35,leaves,[[x+s*.1,.95,z],[x+s*.2,.6,z+.15],[x+s*.22,.1,z+.12],[x+s*.26,-.7,z+.2]],7,.15)
  if(i===1)blossom(k,s>0?0xff8fb4:0xffd35e,0xfff0b0,x+s*.08,1.08,z+.05,.15,s*PI/2,.7)
 }})
 railing(d,(s,a,b)=>{for(const y of [.76,.4])bamboo(k,s,y,a-.14,b+.14)})
 fittings(k,d,0x4f3423,rope,wood.beam)
}
function bamboo(k:Mason,s:Side,y:number,a:number,b:number){
 k.as({gloss:.3},()=>{
  k.sweep(cane,[[s*(edge-.02),y+.02,a],[s*(edge-.02),y-.02,b]],()=>.052,1,7)
  for(let z=a+.3;z<b;z+=.52)k.ring(joint,s*(edge-.02),y,z,.052,.012,{},8)
 })
}
// A woven lamp on a bent cane, hung out over the water.
function basket(k:Mason,x:number,h:number,z:number,s:Side){
 k.sweep(cane,[[x,h-.25,z],[x+s*.18,h+.12,z+.02],[x+s*.5,h+.12,z+.04]],()=>.032,6,5)
 const cx=x+s*.48,y=h-.42
 k.sweep(rope,[[cx,h+.12,z+.04],[cx,y+.4,z+.04]],()=>.014,1,4)
 k.as({glow:.95},()=>k.orb(0xffdc8f,cx,y+.18,z+.04,[.13,.17,.13],9))
 for(const [r,o] of [[.13,.03],[.185,.12],[.185,.24],[.12,.34]] as const)k.ring(0xb98a4a,cx,y+o,z+.04,r,.018,{rx:PI/2},10)
 k.lathe(0xa3793f,cx,y+.33,z+.04,[[0,.12],[.08,.1],[.2,.0],[0,0]],10)
}
