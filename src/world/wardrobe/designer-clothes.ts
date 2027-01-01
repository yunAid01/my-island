import type {Outfit} from './player-clothes.ts'
export type DesignerCut='runner'|'peach'|'sky'|'flower'|'formal'|'jersey'|'lemon'|'track'|'wave'|'spa'|'dungarees'|'tangerine'|'pink'|'peek'
export type DesignerOutfit=Outfit&{designer:DesignerCut,lower:number,sleeve:number,accent:number,ownPants?:true,pictured?:true,team?:'HLE',headwear?:true,hatOnly?:true}
// headwear marks sets drawn with a hat of their own; hatOnly is that hat alone.
// ownPants keeps the wearer's trousers; pictured cards show supplied product art.
const outfit=(id:string,name:string,designer:DesignerCut,color:number,trim:number,lower:number,sleeve:number,accent:number,miles:number,note:string):DesignerOutfit=>
 ({id,name,designer,color,trim,lower,sleeve,accent,miles,note,wood:0,stock:[0,0,0,0]})
const skin=0xffe4bd,pants=0x344666,black=0x252328
const top=(id:string,name:string,designer:DesignerCut,color:number,trim:number,sleeve:number,accent:number,miles:number,note:string):DesignerOutfit=>
 ({...outfit(id,name,designer,color,trim,pants,sleeve,accent,miles,note),ownPants:true,pictured:true})
// The T1 tops come with trousers of their own.
const kit=(...args:Parameters<typeof top>):DesignerOutfit=>({...top(...args),lower:black,ownPants:undefined})
// 예진 original six pieces in the original design sheet order. Prices are
// draft game-mile proposals for local testing; no external money or tooling.
export const designerClothes:readonly DesignerOutfit[]=[
 outfit('kd_dkrc_blue','DKRC 블루 러닝룩','runner',0x193af5,0xfff8eb,0x4b4c54,0x193af5,0xfff8eb,180,'함께 달리는 순간, 우리만의 DKRC.'),
 outfit('kd_peach_hanbok','복숭아빛 리본 한복','peach',0xf7b9d5,0xdf58a9,0xf18457,0xf7b9d5,0xfff8eb,280,'복숭아빛 저고리와 살랑이는 산호빛 치마.'),
 outfit('kd_sky_hanbok','하늘빛 리본 한복','sky',0x78e0f2,0x6876db,0x646d9b,0x78e0f2,0xfff8eb,280,'맑은 하늘빛 저고리, 보랏빛 고름.'),
 outfit('kd_dkrc_black','DKRC 블랙 러닝룩','runner',0x252126,0xfff8eb,0x4b603b,0x252126,0xfff8eb,180,'가볍게 달리는 검정 운동복.'),
 outfit('kd_lilac_flower','달빛 꽃잎 드레스','flower',0xebdcf1,0xd932eb,0xebdcf1,0xffe4bd,0xffe96b,340,'달빛에 피어난 작은 다섯 꽃잎.'),
 outfit('kd_formal_suit','별밤 클래식 정장','formal',0x252126,0xe0dedd,0x656568,0x252126,0x204d6a,340,'단정한 라펠과 네이비 넥타이.'),
 // Second drop. The knit keeps whatever trousers the player already has.
 kit('kd_t1_white','T1 홈 화이트','jersey',0xf6f4f2,0xe02a1f,skin,0x232126,180,'오늘은 홈 경기! 하얀 유니폼을 입고 힘껏 응원하자.'),
 kit('kd_t1_black','T1 나이트 블랙','jersey',0x252328,0xe02a1f,skin,0x252328,180,'밤 경기에 어울리는 검정 유니폼. 소매 끝이 빨갛게 빛나.'),
 {...outfit('kd_lemon','레몬소다 니트 원피스','lemon',0xf9da55,0x9fdcc0,skin,0xf9da55,0x1fb0ad,340,'톡 쏘는 레몬빛에 민트 칼라. 걸을 때마다 치맛단이 물결쳐.'),pictured:true},
 kit('kd_track','T1 트랙 집업','track',0x252328,0xe02a1f,0x252328,0xf4f2f1,280,'목까지 지퍼를 올리면 준비 끝. 바람 부는 날에도 든든해.'),
 top('kd_wave','블루베리 웨이브 니트','wave',0xa79cf0,0x43329c,0xa79cf0,0x43329c,260,'블루베리 물결이 몸통에서 소매까지 이어지는 도톰한 니트.')
]
// Third drop. Saves count clothes by place, so this one joins after the island
// clothes, at the very end of the wardrobe.
export const laterDesigner:readonly DesignerOutfit[]=[
 {...kit('kd_t1_gold','T1 블랙 골드','jersey',0x201e22,0xf2bd3c,skin,0x201e22,180,'까만 유니폼 위에 황금빛 로고. 우승한 날처럼 반짝여.'),pictured:undefined},
 {...kit('lck_hle','한화생명 반팔 유니폼','jersey',black,0xf37321,skin,black,180,'까만 천에 주황 두 줄. 노을처럼 뜨겁게 응원하자.'),pictured:undefined,team:'HLE'},
 {...kit('lck_hle_jacket','한화생명 바람막이','track',black,0xf37321,black,0xf4f2f1,280,'어깨는 주황, 몸판은 까망. 바람 부는 날에도 끄떡없어.'),pictured:undefined,team:'HLE'},
 // Drawn by hand for the shop, each with its own headwear.
 {...outfit('kd_spa','꾸익온천 찜질복','spa',0xffad0a,0x2a2320,0x83838a,0xffad0a,0xfffaf0,240,'보들보들 양머리 수건까지 쓰면 찜질 준비 끝. 식혜는 어디 있지?'),headwear:true},
 {...outfit('kd_dungarees','꽃모자 멜빵바지','dungarees',0x43835a,0x589fc8,0x589fc8,0x43835a,0xb5bab8,300,'노란 꽃을 꽂은 체크 모자와 주머니 큰 멜빵바지. 밭일도 소풍도 좋아.'),headwear:true},
 // The bright-eye collection.
 {...outfit('kd_tangerine','귤빛 멜빵 세트','tangerine',0xf04a22,0xa36a3c,0xa36a3c,0xf04a22,0xe8b23c,280,'귤빛 긴팔 위에 밤색 멜빵. 금빛 단추가 반짝, 주머니엔 귤 하나 쏙!'),pictured:true},
 {...outfit('kd_pink','반짝눈 핑크 상하복','pink',0xf364a8,0xfbf8f3,0xf6b9da,0xf364a8,0xfbf8f3,260,'가슴에서 반짝이는 두 눈. 도톰한 입술까지 꽤 진지한 표정이야.'),pictured:true},
 {...outfit('kd_peek','빼꼼 귀 모자','peek',0xfbf8f3,0x29272b,0,0,0xfbf8f3,150,'이마 위로 빼꼼! 달릴 때마다 처진 귀가 살랑거려.'),pictured:true,headwear:true,hatOnly:true}
]
/** Short sleeves over a bare arm. */
export const shortSleeved=(o:DesignerOutfit|undefined)=>o?.designer==='jersey'||o?.designer==='spa'||o?.designer==='dungarees'||o?.designer==='pink'
/** A hat sold on its own: it goes over whatever is worn. */
export const soloHat=(o:Outfit|undefined)=>!!designerOf(o)?.hatOnly
/** A set that brings nothing for the head. */
export const hatless=(o:Outfit|undefined)=>{const own=designerOf(o);return !!own&&!own.headwear}
export function designerOf(o:Outfit|undefined):DesignerOutfit|undefined{
 return o&&'designer' in o?o as DesignerOutfit:undefined
}
