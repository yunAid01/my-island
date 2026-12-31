import type {HousePlan} from './house-plan.ts'
import {onDoormat} from './doormat.ts'

export type RoomActivity='bed'|'books'|'tea'
export type RoomTarget=RoomActivity|'door'|'dresser'|'fire'

// Pick the closest edge, not the centre of a large piece like the bed.
export function roomTarget(plan:HousePlan,x:number,z:number):RoomTarget|undefined{
 if(onDoormat(plan.depth/2,x,z))return 'door'
 let closest:RoomTarget|undefined,reach=1.24
 for(const key of ['bed','dresser','books','tea','fire'] as const){
  if(plan.room&&(key==='bed'||key==='dresser'))continue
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

export const teaFlavors=[
 {name:'꿀유자차',cup:0xffbc47,aroma:'유자 껍질이 노란 달처럼 둥실 떠올라.'},
 {name:'딸기차',cup:0xed6b72,aroma:'새콤한 딸기 한 조각이 콕, 코끝에 닿았어.'},
 {name:'쑥차',cup:0x59aa85,aroma:'비 온 뒤 숲길 냄새가 찻잔에서 나네.'}
] as const
const moods=[
 {label:'좀 지쳤어',sip:'후우… 어깨가 스르르 풀리네.',note:'오늘은 여기까지 해도 돼. 나머지는 내일의 나랑 같이 하자.'},
 {label:'들뜨는걸',sip:'앗, 웃다가 찻잔이 찰랑했어!',note:'기쁜 날엔 찻잔 바닥에 별이 보인대. 어라, 여기 두 개나 있어!'},
 {label:'보고 싶어',sip:'저쪽 빈자리에도 한 잔 놓고 싶어.',note:'다음엔 둘이 나란히 앉아서, 누가 먼저 마시나 내기해야지.'}
] as const
export type TeaTalk={stage:'choose'|'mood'|'sip'|'note',flavor:number,mood:number}
export const teaOpening:TeaTalk={stage:'choose',flavor:0,mood:0}
export function teaPage(t:TeaTalk){
 const flavor=teaFlavors[t.flavor]!,mood=moods[t.mood]!
 switch(t.stage){
  case 'choose':return {title:'우리 집 찻집',line:'물이 보글보글 끓어. 무슨 차를 마실까?',options:teaFlavors.map(f=>f.name)}
  case 'mood':return {title:flavor.name,line:flavor.name+' 한 잔에 어떤 마음을 담을까?',options:moods.map(m=>m.label)}
  case 'sip':return {title:flavor.name,line:flavor.aroma+' '+mood.sip,options:['다음 이야기']}
  case 'note':return {title:'한 모금 더',line:mood.note,options:['찻잔 놓기','다른 차 마시기']}
 }
}
export function teaChoice(t:TeaTalk,index:number):TeaTalk|undefined{
 if(!Number.isInteger(index)||index<0||index>=teaPage(t).options.length)return t
 switch(t.stage){
  case 'choose':return {...t,stage:'mood',flavor:index}
  case 'mood':return {...t,stage:'sip',mood:index}
  case 'sip':return {...t,stage:'note'}
  case 'note':return index?teaOpening:undefined
 }
}
