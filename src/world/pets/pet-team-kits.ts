import type {SeasonOutfit} from '../wardrobe/season-clothes.ts'

// The islanders' three T1 pieces again, cut for the pets. Same colours and the
// same miles as the grown-up ones. Only append.
/** Tab 8 of the pet shop: the four seasons, rubies, trails, charms and the far islands come first. */
export const teamTab=8
const kit=(id:string,name:string,note:string,color:number,accent:number,second:number,hat:string,coat:string,miles:number):SeasonOutfit&{ruby:number}=>
 ({id,name,note,color,trim:0xe02a1f,accent,second,hat,coat,miles,season:teamTab,grade:0,wood:0,stock:[0,0,0,0],ruby:0})
export const petTeamKits=[
 kit('pet_t1_white','꼬마 T1 홈 화이트','응원 소리는 멍멍! 오늘은 홈 경기야.',0xf6f4f2,0x232126,0xf4f2f1,'cap','tee',180),
 kit('pet_t1_black','꼬마 T1 나이트 블랙','밤 경기에도 졸지 않고 끝까지 볼 거야.',0x252328,0x232126,0xf4f2f1,'cap','tee',180),
 kit('pet_t1_track','꼬마 T1 트랙 집업','지퍼는 코 닿는 데까지 올려 줘.',0x252328,0xf4f2f1,0xd5d8de,'beanie','jacket',280)
]
