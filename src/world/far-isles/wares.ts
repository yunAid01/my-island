import type {SeasonOutfit} from '../wardrobe/season-clothes.ts'
import type {IsleId} from '../travel/station-lines.ts'

// What only the far islands sell. Append-only: a wardrobe keeps the number.
// id | name | note | cloth,trim,accent,second | hat | clothes | miles
// The first set of each list is a present from a quest and is never for sale.
const campus=`
varsity|단국섬 과잠|등 뒤의 별은 다 같이 딴 거야.|1f4f8f,fff6e2,f2b632,fffaf0|cap front.dee:t band:a|varsity chest.dee:t|0
dkrc|DKRC 러닝복|함께 뛴 바퀴가 실밥마다 들어 있어.|2f6fe0,fffaf0,ff7a45,ffd45e|headband tails:a|tee stripes:t chest.sun:b hemband:a|0
exam|시험 기간 후드|모자를 푹 쓰면 베개가 돼.|8f97a8,fff3dc,5a6378,ffb85c|hood bear:t|hoodie pockets:a chest.moon:b|260
freshman|새내기 가디건|이름표를 떼도 설렘은 그대로야.|f7c9d4,fffaf2,d9738f,7fae62|beret side.flower:a|cardigan bag:b bow:a buttons:t|320
labcoat|실험실 가운|보글보글, 오늘 실험은 아마 성공?|fffdf8,8fd0e6,3f8fa8,ffcf4a|swimcap goggles:a|coat pockets:t buttons:a chest.hex:a|420
engineer|공학관 발명복|나사가 하나 남았지만 잘 돌아가!|f08b3c,4b4038,ffd45e,7fc4d6|helmet band:t|overall tools:b pockets:t gloves:a|540
graduate|졸업 가운|모자는 하늘로, 이름은 크게!|2a2f52,f3cf6a,fffaf0,b8433f|mortar tassels:t|robe hem.star:t chest.star:t|980`
const city=`
neonrider|네온 라이더 재킷|밤길에서도 어디 있는지 다 보여.|2b2740,ff5fa8,54e6dc,ffe26a|helmet band:t|jacket zip:a stripes:t chest.star:b hemband:a|0
courier|꿈 배달 조끼|식기 전에 도착하는 게 규칙이야.|ffcf3f,4a3a6b,8fd8e8,ff8fb0|cap front.moon:t|vest pack:t pockets:a chest.moon:t|300
subway|역무원 제복|열차가 들어옵니다, 띠리리!|2f5f8a,ffd45e,fffaf0,e25a4a|cap band:t front.gem:b|coat buttons:t epaulets:t pockets:t|420
pilot|드론 조종사|하늘길은 내가 제일 잘 알아.|7a8a5a,f6e6c4,3a4250,ff9a45|ushanka goggles:a|puffer belt:a scarf:b pockets:t|560
patrol|순찰대 제복|술래잡기는 내가 이길걸?|3f6fb0,fff8ea,ff5a4a,ffd45e|cap band:t front.sun:b|jacket belt:a chest.star:b epaulets:b buttons:t|640
hologram|홀로그램 원피스|움직일 때마다 색이 한 걸음 늦게 와.|cfe4ff,ffd0f0,9ff2e0,c5b0ff|headband ring.star:b|tiered hem.drop:b belt:a bow:b|880
astro|도시 우주복|창문 불빛이 별보다 가까워.|f4f6fb,ff8a3c,5b7fc4,9fe6f0|helmet band:t|puffer quilt:b belt:t chest.moon:a|1200`
// 과잠, one for every corner of the campus. They come after both first sets, so
// the numbers in older wardrobes stay where they are.
const varsities=`
varsitypond|연못 지킴이 과잠|주머니에서 물소리가 나.|2f7f74,fff6e2,a8dcc0,ffd45e|cap front.fish:t band:a|varsity chest.lotus:a|0
varsityblack|흑금 과잠|졸업반만 안다는 바로 그 색.|26242e,f2c24a,fff6e2,f2c24a|cap front.dee:t band:t|varsity chest.dee:t|480
varsityred|체육관 과잠|준비 운동은 이미 끝났어.|b8433f,fffaf0,f2b632,fffaf0|cap front.star:t band:a|varsity chest.star:t|480
varsitysky|하늘 과잠|날씨 좋은 날 교정 색 그대로.|8fc7ea,fffaf0,3f73b8,ffd45e|cap front.cloud:t band:a|varsity chest.cloud:t|520
varsitypink|벚꽃길 과잠|사월 첫째 주에만 입기엔 아까워.|f5a9c0,fffaf0,c8557f,ffe2ea|cap front.flower:t band:a|varsity chest.flower:t|560
varsitygreen|도서관 과잠|자리 맡아 둔 거 아니고 내 옷이야.|2f6b4a,fff3dc,d9b45a,fff3dc|cap front.book:t band:a|varsity chest.book:t pockets:t|560
varsityviolet|음악관 과잠|단추를 채우면 도, 레, 미.|6a4f9c,fff6e2,ffb0d0,ffd45e|cap front.note:b band:a|varsity chest.note:b|620
varsityoff|크림 과잠|커피를 조심해. 정말로.|f7ecd4,1f4f8f,c98a4a,1f4f8f|cap front.dee:t band:t|varsity chest.dee:t|620
varsitybear|곰곰 과잠|등 뒤에서 곰이 응원해 줘.|7a4f34,ffe6c0,f2b632,ffe6c0|cap bear:t band:a|varsity chest.heart:a pockets:t|760
varsitystar|축제의 밤 과잠|불꽃이 터질 때 제일 예쁜 옷.|1c2450,ffd84d,ff7a9c,9fe6f0|cap front.burst:t band:a|varsity chest.dee:t all.star:t|980`
const campusPets=`
puppyvarsity|꼬마 과잠|형아 학교 구경 왔어요.|1f4f8f,fff6e2,f2b632,fffaf0|cap front.dee:t|varsity chest.dee:t|260
napper|낮잠 이불|딱 오 분만 더. 정말로.|b9c7e6,fffaf0,f2b0be,ffd45e|night pom:t|robe quilt:t all.star:b|340
scholar|강아지 박사|멍멍학을 전공했습니다.|2a2f52,f3cf6a,fffaf0,b8433f|mortar tassels:t|cape clasp:t hem.star:t bow:b|720`
const cityPets=`
robopup|로봇 강아지|삐빅. 간식을 입력하세요.|dfe6ee,5b7fc4,ff8a3c,9fe6f0|helmet band:t|puffer belt:t chest.gem:a quilt:a|380
neonpup|네온 산책복|밤 산책은 내가 앞장설게.|2b2740,ff5fa8,54e6dc,ffe26a|beanie pom:t|hoodie stripes:t pockets:a chest.heart:t|460
taxipup|꼬마 택시|타세요! 요금은 쓰다듬기 한 번.|ffcf3f,3a3540,fffaf0,ef6a5a|cap band:t front.sun:a|vest checks:t chest.star:a|640`
const varsityPets=`
puppyblack|꼬마 흑금 과잠|나도 졸업반이야. 멍.|26242e,f2c24a,fff6e2,f2c24a|cap front.dee:t|varsity chest.dee:t|300
puppypink|꼬마 벚꽃 과잠|꽃잎을 물어 오는 게 전공.|f5a9c0,fffaf0,c8557f,ffe2ea|cap front.flower:t|varsity chest.flower:t|300
puppygreen|꼬마 도서관 과잠|쉿, 간식은 조용히 먹기.|2f6b4a,fff3dc,d9b45a,fff3dc|cap front.book:t|varsity chest.book:t|300`
/** sleeve: arms of another colour, as on a letterman jacket. */
export type Ware=SeasonOutfit&{isle:IsleId,sleeve?:number}
const list=(raw:string,isle:IsleId,season:number):Ware[]=>raw.trim().split('\n').map(line=>{
 const [id,name,note,dyes,hat,coat,fare]=line.split('|') as [string,string,string,string,string,string,string]
 const [color,trim,accent,second]=dyes.split(',').map(v=>parseInt(v,16)) as [number,number,number,number],miles=Number(fare)
 return {id,name,note,color,trim,accent,second,hat,coat,miles,wood:0,stock:[0,0,0,0],season,isle,...(coat.startsWith('varsity')?{sleeve:trim}:{}),grade:!miles||miles>700?3:miles>500?2:miles>350?1:0}
})
/** Season 6 sits after the four seasons, the ruby rail and the designer's own. */
export const isleClothes:readonly Ware[]=[...list(campus,'dankook',6),...list(city,'future-city',6),...list(varsities,'dankook',6)]
export const islePets:readonly (Ware&{ruby:number})[]=[...list(campusPets,'dankook',7),...list(cityPets,'future-city',7),...list(varsityPets,'dankook',7)].map(o=>({...o,ruby:0}))
