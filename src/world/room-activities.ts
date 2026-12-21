import type {HousePlan} from './house-plan.ts'

export type RoomActivity='bed'|'books'|'tea'
export type RoomTarget=RoomActivity|'door'|'dresser'|'fire'

// Pick the closest edge, not the centre of a large piece like the bed.
export function roomTarget(plan:HousePlan,x:number,z:number):RoomTarget|undefined{
 if(Math.abs(x)<=1.28&&z>=plan.entry-.24)return 'door'
 let closest:RoomTarget|undefined,reach=1.24
 for(const key of ['bed','dresser','books','tea','fire'] as const){
  const part=plan[key]
  if(!part)continue
  const distance=Math.hypot(Math.max(0,Math.abs(x-part.x)-part.w/2),Math.max(0,Math.abs(z-part.z)-part.d/2))
  if(distance<reach){closest=key;reach=distance}
 }
 return closest
}

export const pages=[
 '첫눈이 오던 밤, 다람쥐 한 마리가 빈 찻잔에 별을 하나 담았어.',
 '아침에 보니 별은 사라지고, 찻잔 바닥에 작은 지도가 남아 있었지.',
 '지도를 따라가니 친구가 기다리고 있었어. 이번엔 찻잔이 두 개였단다.'
]
