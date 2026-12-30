import type {Region} from '../land/terrain.ts'

import {extraSpecies,type FieldSpecies} from './field-species.ts'

type Tier='normal'|'heavy'|'chief'
type FieldMonster={variant:0|1|2,hp:number,size:number,tempo:number,radius:number,reach:number,tier:Tier,name?:string,species?:FieldSpecies}
type Rank=readonly [name:string,hp:number,size:number]
const regional:Record<Exclude<Region,'home'>,readonly [Rank,Rank]>={
 lava:[['용암 골렘',10,2.2],['불꽃 비룡',12,1.95]],
 sky:[['천둥 산양',6,1.75],['폭풍 구름용',10,2.05]],
 ice:[['빙하 뿔수호자',7,1.85],['오로라 여왕여우',9,1.9]],
 amazon:[['거대 이끼 숲정령',7,1.85],['황금 왕개구리',11,2.05]],
 deep:[['갑옷 복어',6,1.7],['별빛 고래수호자',12,2.1]],
 desert:[['모래 언덕수호자',7,1.75],['황금왕 풍뎅이',10,2]],
 squirrel:[['왕밤송이 수호자',5,1.65],['도토리 왕다람쥐',8,1.8]],
 moon:[['월석 골렘',10,2.15],['은빛 달토끼 대장',12,1.95]]
}
// Reuse the established population and encounter positions. Every seven slots
// contain small ground/flying creatures, a heavy and a distinct chief.
export function fieldMonster(id:Region,slot:number):FieldMonster{
 const normal:FieldMonster={variant:slot%2?1:0,hp:3,size:1,tempo:1,radius:0,reach:0,tier:'normal'}
 if(id==='home')return normal
 const phase=slot%7
 if(phase===2||phase===4){
  const chief=phase===2,[name,hp,size]=regional[id][chief?1:0]
  const radius=.75+(size-1)*.85
  return {variant:chief?2:0,name,hp,size,tempo:chief?.72:.64,radius,reach:radius-.55,tier:chief?'chief':'heavy'}
 }
 return {...normal,...extraSpecies(id,slot),hp:phase===3||phase===6?4:3}
}
// Big rigs need enough dry, reasonably level ground for their entire stance.
export function fieldFooting(floor:(x:number,z:number)=>number|null,x:number,z:number,radius:number){
 const y=floor(x,z)
 if(y===null||!radius)return y
 for(const [dx,dz] of [[radius,0],[-radius,0],[0,radius],[0,-radius]] as const){
  const h=floor(x+dx,z+dz)
  if(h===null||Math.abs(h-y)>1.05)return null
 }
 return y
}
