import type {Outfit} from './player-clothes.ts'
export type DesignerCut='runner'|'peach'|'sky'|'flower'|'formal'|'jersey'|'lemon'|'track'|'wave'
export type DesignerOutfit=Outfit&{designer:DesignerCut,lower:number,sleeve:number,accent:number,ownPants?:true,pictured?:true}
// ownPants keeps the wearer's trousers; pictured cards show supplied product art.
const outfit=(id:string,name:string,designer:DesignerCut,color:number,trim:number,lower:number,sleeve:number,accent:number,miles:number,note:string):DesignerOutfit=>
 ({id,name,designer,color,trim,lower,sleeve,accent,miles,note,wood:0,stock:[0,0,0,0]})
const skin=0xffe4bd,pants=0x344666
const top=(id:string,name:string,designer:DesignerCut,color:number,trim:number,sleeve:number,accent:number,miles:number,note:string):DesignerOutfit=>
 ({...outfit(id,name,designer,color,trim,pants,sleeve,accent,miles,note),ownPants:true,pictured:true})
// 예진 original six pieces in the original design sheet order. Prices are
// draft game-mile proposals for local testing; no external money or tooling.
export const designerClothes:readonly DesignerOutfit[]=[
 outfit('kd_dkrc_blue','DKRC 블루 러닝룩','runner',0x193af5,0xfff8eb,0x4b4c54,0x193af5,0xfff8eb,180,'함께 달리는 순간, 우리만의 DKRC.'),
 outfit('kd_peach_hanbok','복숭아빛 리본 한복','peach',0xf7b9d5,0xdf58a9,0xf18457,0xf7b9d5,0xfff8eb,280,'복숭아빛 저고리와 살랑이는 산호빛 치마.'),
 outfit('kd_sky_hanbok','하늘빛 리본 한복','sky',0x78e0f2,0x6876db,0x646d9b,0x78e0f2,0xfff8eb,280,'맑은 하늘빛 저고리, 보랏빛 고름.'),
 outfit('kd_dkrc_black','DKRC 블랙 러닝룩','runner',0x252126,0xfff8eb,0x4b603b,0x252126,0xfff8eb,180,'가볍게 달리는 검정 운동복.'),
 outfit('kd_lilac_flower','달빛 꽃잎 드레스','flower',0xebdcf1,0xd932eb,0xebdcf1,0xffe4bd,0xffe96b,340,'달빛에 피어난 작은 다섯 꽃잎.'),
 outfit('kd_formal_suit','별밤 클래식 정장','formal',0x252126,0xe0dedd,0x656568,0x252126,0x204d6a,340,'단정한 라펠과 네이비 넥타이.'),
 // Second drop: worn with whatever trousers the player already has, except the dress.
 top('kd_t1_white','T1 홈 화이트','jersey',0xf6f4f2,0xe02a1f,skin,0x232126,180,'오늘은 홈 경기! 하얀 유니폼을 입고 힘껏 응원하자.'),
 top('kd_t1_black','T1 나이트 블랙','jersey',0x252328,0xe02a1f,skin,0x252328,180,'밤 경기에 어울리는 검정 유니폼. 소매 끝이 빨갛게 빛나.'),
 {...outfit('kd_lemon','레몬소다 니트 원피스','lemon',0xf9da55,0x9fdcc0,skin,0xf9da55,0x1fb0ad,340,'톡 쏘는 레몬빛에 민트 칼라. 걸을 때마다 치맛단이 물결쳐.'),pictured:true},
 top('kd_track','T1 트랙 집업','track',0x252328,0xe02a1f,0x252328,0xf4f2f1,280,'목까지 지퍼를 올리면 준비 끝. 바람 부는 날에도 든든해.'),
 top('kd_wave','블루베리 웨이브 니트','wave',0xa79cf0,0x43329c,0xa79cf0,0x43329c,260,'블루베리 물결이 몸통에서 소매까지 이어지는 도톰한 니트.')
]
export function designerOf(o:Outfit|undefined):DesignerOutfit|undefined{
 return o&&'designer' in o?o as DesignerOutfit:undefined
}
