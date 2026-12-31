import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides} from '../../sky/landmarks/mason.ts'
import {wing} from '../../sky/landmarks/plumage.ts'
import {edge,fittings,foot,free,planking,railing,sagging,stallFloor,type Dock,type Timber} from './frame.ts'

// 하늘섬: cream boards edged with gold. It lies on stone feet over the meadow
// and on a bank of cloud where the island ends.
const wood:Timber={boards:[0xffe9bd,0xf6d9a2,0xfff3d6],beam:0xc9a675,trim:0xe2b04a,nail:0xb98a35,cap:.05}
const white=0xfdfaf2,gold=0xf0b741,cloud=[0xffffff,0xf4f8ff,0xe9f1ff]
export function skyDock(k:Mason,d:Dock){
 planking(k,d,wood)
 const pile=(x:number,z:number)=>{
  const bed=d.bed(x,z)
  if(bed>-1.4){k.block(0xe6e0d2,x,foot(d,x,z),z,.46,-foot(d,x,z)-.15,.46,{},.05);return}
  for(let i=0;i<4;i++)k.steady(.01,()=>k.orb(cloud[i%3]!,x+(k.roll()-.5)*.7,-.98-.2*k.roll(),z+(i-1.5)*.42,[.62+.2*k.roll(),.42+.16*k.roll(),.55],12))
 }
 stallFloor(k,d,wood,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.5,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,h=last?1.05:.8
  k.block(white,x,-.3,z,.3,.42,.3,{},.04)
  // A turned baluster, waisted and ringed.
  k.lathe(white,x,.12,z,[[0,h],[.09,h],[.06,h*.8],[.1,h*.45],[.12,h*.25],[.07,h*.08],[.13,0],[0,0]],12)
  k.as({gloss:.75},()=>{k.lathe(gold,x,.12+h*.8,z,[[.06,-.03],[.1,0],[.06,.03]],10);k.orb(gold,x,.18+h,z,.1,10)})
  if(!last)continue
  k.as({glow:.7,gloss:.5},()=>k.orb(0xfff0c0,x,.34+h,z,.15,12))
  k.within(x,h-.1,z,{ry:s*.35,s:.42},()=>wing(k,s,[[.1,0,0],[.7,1.1,-.05],[1.5,1.7,-.15],[2.3,1.6,-.25]],0xffffff,[[0xffffff,0xbfe0f7],[0xffffff,0xdcedfb],[0xfff4d8,0xffffff]]))
 }})
 railing(d,(s,a,b)=>k.sweep(0x7cc4ea,sagging([s*edge,.84,a],[s*edge,.84,b],.2),()=>.045,7,6))
 fittings(k,d,gold,0xcfe6f5,wood.beam)
}
