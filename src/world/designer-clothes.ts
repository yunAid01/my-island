import type {Outfit} from './player-clothes.ts'
export type DesignerCut='runner'|'peach'|'sky'|'flower'|'formal'
export type DesignerOutfit=Outfit&{designer:DesignerCut,lower:number,sleeve:number,accent:number}
const outfit=(id:string,name:string,designer:DesignerCut,color:number,trim:number,lower:number,sleeve:number,accent:number,miles:number,note:string):DesignerOutfit=>
 ({id,name,designer,color,trim,lower,sleeve,accent,miles,note,wood:0,stock:[0,0,0,0]})
// 예진 original six pieces in the original design sheet order. Prices are
// draft game-mile proposals for local testing; no external money or tooling.
export const designerClothes:readonly DesignerOutfit[]=[
 outfit('kd_dkrc_blue','DKRC 블루 러닝룩','runner',0x193af5,0xfff8eb,0x4b4c54,0x193af5,0xfff8eb,180,'함께 달리는 순간, 우리만의 DKRC.'),
 outfit('kd_peach_hanbok','복숭아빛 리본 한복','peach',0xf7b9d5,0xdf58a9,0xf18457,0xf7b9d5,0xfff8eb,280,'복숭아빛 저고리와 살랑이는 산호빛 치마.'),
 outfit('kd_sky_hanbok','하늘빛 리본 한복','sky',0x78e0f2,0x6876db,0x646d9b,0x78e0f2,0xfff8eb,280,'맑은 하늘빛 저고리, 보랏빛 고름.'),
 outfit('kd_dkrc_black','DKRC 블랙 러닝룩','runner',0x252126,0xfff8eb,0x4b603b,0x252126,0xfff8eb,180,'가볍게 달리는 검정 운동복.'),
 outfit('kd_lilac_flower','달빛 꽃잎 드레스','flower',0xebdcf1,0xd932eb,0xebdcf1,0xffe4bd,0xffe96b,340,'달빛에 피어난 작은 다섯 꽃잎.'),
 outfit('kd_formal_suit','별밤 클래식 정장','formal',0x252126,0xe0dedd,0x656568,0x252126,0x204d6a,340,'단정한 라펠과 네이비 넥타이.')
]
export function designerOf(o:Outfit|undefined):DesignerOutfit|undefined{
 return o&&'designer' in o?o as DesignerOutfit:undefined
}
