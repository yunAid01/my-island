export type Neighbor={
 slot:number,id:string,name:string,hair:'long'|'curl'|'bun'|'pony'|'braid'|'bob'|'bangs'|'short',
 hairColor:number,top:number,bottom:number,outfit:'dress'|'skirt'|'pants'|'shorts'|'swim'|'check',
 face:'smile'|'pout'|'wink'|'laugh'|'sleep'|'proud',prop:string,lines:readonly string[]
}
const ink=0x211f26,chestnut=0x4a301e,cocoa=0x835436,cream=0xfff8e9
// Profile v1 reserves slot 1 for the retired resident. Never compact old saves.
export const lookCounts=[3,2,3,3,4] as const
function resident(slot:number,id:string,name:string,hairColor:number){
 return (hair:Neighbor['hair'],top:number,bottom:number,outfit:Neighbor['outfit'],face:Neighbor['face'],prop:string,...lines:string[]):Neighbor=>
  ({slot,id,name,hair,hairColor,top,bottom,outfit,face,prop,lines})
}
const kang=resident(0,'kang','강',ink)
const pup=resident(2,'park-pup','박',chestnut),min=resident(3,'min','민',ink)
const hyoseon=resident(4,'hyoseon','효선',cocoa)
export const residents:readonly (readonly Neighbor[])[]=[
 [
  kang('curl',cream,0x48424e,'pants','smile','party','오늘 누구 생일이게?','아무도 없으면 오늘은 꾸익 섬 생일로 할까? 촛불은 네가 불어 줘!'),
  kang('curl',0x81b6a2,0x413f4e,'pants','wink','camera','거기서 잠깐만! 파도가 들어올 때 찍어 줄게.','하나, 둘, 꾸익! 앗, 나만 눈 감았네.'),
  kang('curl',ink,0x574c47,'pants','proud','bow','오늘은 꽃핀을 꽂았어. 바람에 날아가면 꼭 잡아 줘.')
 ],
 [
  pup('long',ink,0x3fb6bc,'pants','smile','puppy','쉿! 머리 위에서 누가 자고 있거든.','산책 나왔는데 오늘도 나만 걷는 중이야.'),
  pup('long',cream,0x4aaeb4,'pants','laugh','puppy','하하하! 방금 꿈에서 달렸나 봐.','쪼그만 발로 내 머리를 막 차더라니까.'),
  pup('long',0x91553e,0xf9a5d0,'pants','wink','snow','눈사람이 내 머리를 명당으로 골랐어. 그늘이 어디더라?')
 ],
 [
  min('long',cream,0xf64dba,'skirt','proud','crown','오늘만큼은 내가 꾸익 섬 공주야!','첫 번째 명령! 우리 바닷가로 놀러 가자.'),
  min('bun',0x49ac70,0x49ac70,'check','laugh','heart','이 초록 체크 원피스 어때?','곰돌이가 자기도 한 벌만 만들어 달래.'),
  min('bun',ink,0x474156,'pants','smile','keys','열쇠는 챙겼는데… 차를 어디 뒀더라?','에이, 그냥 같이 걸어가자.')
 ],
 [
  hyoseon('long',0x24222d,0x24222d,'dress','pout','bunny','이 귀가 쫑긋하면 멀리 있는 파도 소리도 들려.','어? 배에서 나는 소리였나 봐.'),
  hyoseon('long',0xf04025,0xf04025,'swim','pout','swim','준비 운동은 끝! 오늘 바닷물은 차가우려나?','발끝만 담가 보고 올게. 먼저 들어가면 안 돼!'),
  hyoseon('curl',cream,ink,'shorts','proud','shades','선글라스 찾느라 한참 헤맸는데, 머리 위에 있었어.'),
  hyoseon('pony',0xf9dc53,0x87dae4,'skirt','wink','bow','섬을 걷다가 노란 꽃을 찾았어. 나랑 잘 어울려?')
 ]
]
