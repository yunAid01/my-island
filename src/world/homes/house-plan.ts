import {matFloor} from './doormat.ts'
export const roomNames=['안방','작은 서재','다이닝룸','별빛 다락방'] as const
export const houseSizes=[
 {width:13,depth:10,area:'아늑한 방'},
 {width:15,depth:12,area:'서재와 창가 책장'},
 {width:18,depth:13,area:'다이닝룸과 티 테이블'},
 {width:21,depth:15,area:'벽난로와 별빛 다락방'}
] as const

// The collision footprint travels with the furniture on each extension.
export function housePlan(level:number,room=0){
 if(!Number.isInteger(room)||room!==0&&(room>level||!roomNames[room]))throw new RangeError('Unknown room')
 const size=houseSizes[room||level]??houseSizes[0]
 const right=size.width/2,back=-size.depth/2
 const bed={x:2-right,z:back+2.3,w:2.7,d:4}
 const dresser={x:right-2,z:back+1.2,w:2.68,d:1.5}
 const books=level>=1&&(!room||room===1)?{x:5-right,z:back+.57,w:2.3,d:.89}:null
 const tea=level>=2&&(!room||room===2)?{x:right-2.6,z:.6,w:2.52,d:2.28}:null
 const fire=level>=3&&(!room||room===3)?{x:2.25,z:back+.8,w:2.8,d:1.36}:null
 const pieces=room?[books,tea,fire]:[bed,dresser,books,tea,fire]
 const left=.7-right,near=-back-.52,far=back+.8
 function clear(x:number,z:number){
  return x>=left&&x<=-left&&z>=far&&(z<=near||matFloor(-back,x,z))&&
   !pieces.some(o=>o&&Math.abs(x-o.x)<o.w/2+.46&&Math.abs(z-o.z)<o.d/2+.46)
 }
 return {...size,room,pieces,bed,dresser,books,tea,fire,clear,entry:-back-1.3,left,near,far}
}

export type HousePlan=ReturnType<typeof housePlan>
