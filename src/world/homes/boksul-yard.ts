import {nurserySite} from '../harbor/harbor-district.ts'
export const yardCenter=nurserySite
export const nursery={side:8.7,front:3.9,back:-3.8,gate:1.72}
// Local coordinates: equipment is separated by soft ground and the middle
// remains a wide, unobstructed arrival / ball-play court.
export const nurseryLayout={
 zones:[
  {id:'snow',x:-6.55,z:-.11,w:3.62,d:6.86,color:0xa4d4e8},
  {id:'slide',x:5.36,z:-.11,w:1.7,d:6.86,color:0xf2c87c},
  {id:'gym',x:7.25,z:-.11,w:1.95,d:6.86,color:0x92cbb4}
 ],
 path:{x:0,z:3.8,w:2.45,d:3.7},court:{x:0,z:-.32,r:2.87}
} as const
export const yardSpot={x:yardCenter.x,z:yardCenter.z+nursery.front}

export function nurseryBlocked(x:number,z:number){
 const a=Math.abs(x-yardCenter.x),b=z-yardCenter.z
 if(a>nursery.side+.38||b>nursery.front+.38||b< -8)return false
 if(b<nursery.back-.38)return a<4.48
 return b<nursery.back+.38||a>nursery.side-.38||
  (b>nursery.front-.38&&a>nursery.gate-.38)||
  (a>4.4&&b> -3.8&&b<3.34)
}
export function nearNursery(x:number,z:number){
 const a=Math.abs(x-yardCenter.x),b=z-yardCenter.z
 return (a<nursery.side&&b>nursery.back&&b<nursery.front||
  a<nursery.gate&&b>=nursery.front&&b<nursery.front+1.65)&&!nurseryBlocked(x,z)
}
export function nurseryReserved(x:number,z:number,margin=0){
 const b=z-yardCenter.z
 return Math.abs(x-yardCenter.x)<nursery.side+1+margin&&b> -8.5-margin&&b<nursery.front+1.85+margin
}
