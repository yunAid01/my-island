export const yardCenter={x:-9,z:-24.5}
export const nursery={side:5.9,front:3.9,back:-3.8,gate:1.72}
export const yardSpot={x:yardCenter.x,z:yardCenter.z+nursery.front}

export function nurseryBlocked(x:number,z:number){
 const a=Math.abs(x-yardCenter.x),b=z-yardCenter.z
 if(a>nursery.side+.38||b>nursery.front+.38||b< -8)return false
 if(b<nursery.back-.38)return a<4.48
 return b<nursery.back+.38||a>nursery.side-.38||
  (b>nursery.front-.38&&a>nursery.gate-.38)||
  (a>4.4&&b> -3.42&&b<2.95)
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
