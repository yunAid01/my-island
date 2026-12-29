import type {DesignerOutfit} from './designer-clothes.ts'

// One supporter's kit for each LCK team of the 2027 season besides T1, which has
// sets of its own. One cut is shared; a team is its colours, a pattern and letters.
export type TeamPattern='claw'|'rugby'|'hem'|'side'|'pulse'|'ears'|'sash'|'scales'|'pinstripe'
export type Team={letters:string,ink:number,shoulder:number,pattern:TeamPattern}
const black=0x252328,white=0xf6f4f2,skin=0xffe4bd
const team=(letters:string,name:string,pattern:TeamPattern,color:number,trim:number,shoulder:number,ink:number,note:string):DesignerOutfit=>
 ({id:'lck_'+letters.toLowerCase(),name,designer:'jersey',color,trim,lower:black,sleeve:skin,accent:trim,miles:180,wood:0,stock:[0,0,0,0],note,team:{letters,ink,shoulder,pattern}})
// Append only: saves count clothes by place.
export const lckClothes:readonly DesignerOutfit[]=[
 team('GEN','젠지 유니폼','claw',white,0xd3a53c,black,0xb98a26,'하얀 유니폼 옆구리에 호랑이 발톱 자국. 황금빛으로 한 판 할퀴어 볼까?'),
 team('HLE','한화생명 유니폼','rugby',black,0xf37321,black,0xf37321,'까만 천에 주황 두 줄. 노을처럼 뜨겁게 응원하자.'),
 team('DK','디플러스 기아 유니폼','hem',white,0x5accc0,black,black,'민트빛 밑단이 살랑. 깔끔하게 한 타 가자!'),
 team('KT','kt 롤스터 유니폼','side',white,0xe0202c,black,0xe0202c,'까만 어깨에 빨간 옆선. 롤러코스터처럼 신나게 달려.'),
 team('NS','농심 레드포스 유니폼','pulse',black,0xdc2430,0xdc2430,white,'가슴을 가로지르는 빨간 심장 박동. 두근두근, 경기 시작!'),
 team('BFX','BNK 피어엑스 유니폼','ears',0x23242f,0xffc828,0x23242f,0xffc828,'어깨에 쫑긋한 여우 귀 무늬. 겁 없이 달려 보자.'),
 team('DNS','DN 수퍼스 유니폼','sash',black,0x2f62f0,black,white,'파란 물결 하나가 비스듬히 휙. 바닷바람이 부는 것 같아.'),
 team('KRX','키움 DRX 유니폼','scales',white,0x3f74e6,0x263a80,0x263a80,'밑단에 파란 용 비늘이 가지런해. 용처럼 날아오르자!'),
 team('BRO','한진 브리온 유니폼','pinstripe',0x14504a,0xdcefe6,0x14504a,0xf4fbf7,'짙은 숲빛에 하얀 줄무늬. 끝까지 함께 가자.')
]
