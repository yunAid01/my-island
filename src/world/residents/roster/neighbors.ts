import type {FriendAvatar} from '../../wardrobe/avatar.ts'

export type Neighbor={
 slot:number,id:string,name:string,bio:string,hair:'long'|'curl'|'bun'|'pony'|'braid'|'bob'|'bangs'|'short',
 hairColor:number,top:number,bottom:number,outfit:'dress'|'skirt'|'pants'|'shorts'|'swim'|'check',
 face:'smile'|'pout'|'wink'|'laugh'|'sleep'|'proud',prop:string,lines:readonly string[]
}
const ink=0x211f26,chestnut=0x4a301e,cocoa=0x835436,cream=0xfff8e9
// Profile v1 reserves slot 1 for the retired resident. Never compact old saves.
export const lookCounts=[3,2,3,3,4,2] as const
function resident(slot:number,id:string,name:string,hairColor:number,bio:string){
 return (hair:Neighbor['hair'],top:number,bottom:number,outfit:Neighbor['outfit'],face:Neighbor['face'],prop:string,...lines:string[]):Neighbor=>
  ({slot,id,name,bio,hair,hairColor,top,bottom,outfit,face,prop,lines})
}
// Internal IDs keep the old wardrobe, letter and home keys stable.
const kang=resident(0,'kang','경민',ink,'자기만의 감성을 가진 멋쟁이 ENFJ')
const pup=resident(2,'park-pup','수빈',chestnut,'공부와 사회생활에 지쳐도 늘 해내는 멋쟁이')
const min=resident(3,'min','서영',ink,'통통 튀는 매력과 자신감 가득한 여왕님')
const hyoseon=resident(4,'hyoseon','효선',cocoa,'자상하고 엉뚱한 공주님')
const hyerin=resident(5,'hyerin','혜린',0x17161b,'엉뚱하고 발랄한 순수함이 매력인 친구')
export const residents:readonly (readonly Neighbor[])[]=[
 [
  kang('curl',cream,0x48424e,'pants','smile','party','휴식의 날을 선포합니다!','오늘도 고생 많았지? 잠깐 쉬어도 돼.','구구… 구'),
  kang('curl',0x81b6a2,0x413f4e,'pants','wink','camera','거기서 잠깐만! 파도가 들어올 때 찍어 줄게.','하나, 둘, 꾸익! 앗, 나만 눈 감았네.'),
  kang('curl',ink,0x574c47,'pants','proud','bow','오늘은 꽃핀을 꽂았어. 바람에 날아가면 꼭 잡아 줘.')
 ],
 [
  pup('long',ink,0x3fb6bc,'pants','smile','puppy','하 이번 주도 바쁘다…','도비는 자유야~~ 어..라?','ㅎㅇㅎㅇ~'),
  pup('long',cream,0x4aaeb4,'pants','laugh','puppy','어어 안뇽. ㅋㅋㅋ','커피 한 잔 마시면 정신이 좀 들 것 같아.'),
  pup('long',0x91553e,0xf9a5d0,'pants','wink','snow','눈사람이 내 머리를 명당으로 골랐어. 그늘이 어디더라?')
 ],
 [
  min('bun',0x40b464,0x40b464,'check','laugh','crown','흥 !','우리 만나자~~ 놀자~~','우리 또 언제볼까?! ><'),
  min('long',cream,0xf64dba,'skirt','proud','heart','우리 만나자~~ 오늘 뭐 할래?','나도 후보 고를게. 날짜부터 정하자!'),
  min('bun',ink,0x474156,'pants','smile','camera','노을 사진은 어디서 찍으면 예쁠까?','같이 구경할래?')
 ],
 [
  hyoseon('long',0xfff3d6,0xc8431d,'dress','pout','bunny','나 수영 다녀올겡!','바다소리 안들리냐구 ? 내 배에서 나는 소리양 아 배고파..','나도 귀여운거 알아~~'),
  hyoseon('long',0xf04025,0xf04025,'swim','pout','swim','준비 운동은 끝! 오늘 바닷물은 차가우려나?','발끝만 담가 보고 올게. 먼저 들어가면 안 돼!'),
  hyoseon('bangs',0xfff3d6,0xc8431d,'dress','smile','shades','선글라스 찾느라 한참 헤맸는데, 머리 위에 있었어.'),
  hyoseon('pony',0xf9dc53,0x87dae4,'skirt','wink','bow','섬을 걷다가 노란 꽃을 찾았어. 나랑 잘 어울려?')
 ],
 [
  hyerin('bangs',0x684637,0x29272c,'pants','laugh','phone','헐 ~~ 너무 귀엽다','실이랑 인형 구경하는 거 진짜 재밌엉!','잠시만 시루랑 산책 다녀올게!'),
  hyerin('bangs',0xa4f597,0x2a2b31,'pants','smile','peach','시루야, 산책 한 바퀴 더 갈까?','산책 끝나면 뜨개질도 하고 싶엉!')
 ]
]

// Lookup by identity, never by wardrobe or menu position.
export function mainRole(id:string){
 return id==='hyoseon'?2 as const:id==='hyerin'?3 as const:undefined
}
const homes:Partial<Record<FriendAvatar,string>>={kyungmin:'kang',seoyoung:'min',subin:'park-pup'}
export function mainLook(id:FriendAvatar){
 return residents.find(([first])=>first!.id===(homes[id]??id))![0]!
}
