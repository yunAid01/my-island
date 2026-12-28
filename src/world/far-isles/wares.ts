import type {SeasonOutfit} from '../season-clothes.ts'
import type {IsleId} from '../station-lines.ts'

// What only the far islands sell. Append-only: a wardrobe keeps the number.
// id | name | note | cloth,trim,accent,second | hat | clothes | miles
// The first set of each list is a present from a quest and is never for sale.
const campus=`
varsity|단국섬 과잠|등 뒤의 별은 다 같이 딴 거야.|1f4f8f,fff6e2,f2b632,fffaf0|cap front.letter:t band:a|jacket chest.star:a zip:t collar:t hemband:t|0
dkrc|DKRC 러닝복|함께 뛴 바퀴가 실밥마다 들어 있어.|2f6fe0,fffaf0,ff7a45,ffd45e|headband tails:a|tee stripes:t chest.sun:b hemband:a|0
exam|시험 기간 후드|모자를 푹 쓰면 베개가 돼.|8f97a8,fff3dc,5a6378,ffb85c|hood bear:t|hoodie pockets:a chest.mug:b patches:a|260
freshman|새내기 가디건|이름표를 떼도 설렘은 그대로야.|f7c9d4,fffaf2,d9738f,7fae62|beret side.flower:a|cardigan bag:b bow:a buttons:t|320
labcoat|실험실 가운|보글보글, 오늘 실험은 아마 성공?|fffdf8,8fd0e6,3f8fa8,ffcf4a|swimcap goggles:a|coat pockets:t buttons:a chest.hex:a|420
engineer|공학관 발명복|나사가 하나 남았지만 잘 돌아가!|f08b3c,4b4038,ffd45e,7fc4d6|helmet band:t|overall tools:b pockets:t gloves:a|540
graduate|졸업 가운|모자는 하늘로, 이름은 크게!|2a2f52,f3cf6a,fffaf0,b8433f|mortar tassels:t|robe sash:b collar:t hem.star:t|980`
const city=`
neonrider|네온 라이더 재킷|밤길에서도 어디 있는지 다 보여.|2b2740,ff5fa8,54e6dc,ffe26a|helmet band:t|jacket zip:a stripes:t chest.star:b hemband:a|0
courier|꿈 배달 조끼|식기 전에 도착하는 게 규칙이야.|ffcf3f,4a3a6b,8fd8e8,ff8fb0|cap front.moon:t|vest pack:t pockets:a chest.moon:t|300
subway|역무원 제복|열차가 들어옵니다, 띠리리!|2f5f8a,ffd45e,fffaf0,e25a4a|cap band:t front.gem:b|suit buttons:t epaulets:t|420
pilot|드론 조종사|하늘길은 내가 제일 잘 알아.|7a8a5a,f6e6c4,3a4250,ff9a45|ushanka goggles:a|puffer patches:t belt:a scarf:b|560
patrol|순찰대 제복|술래잡기는 내가 이길걸?|3f6fb0,fff8ea,ff5a4a,ffd45e|cap band:t front.sun:b|jacket belt:a chest.star:b epaulets:b buttons:t|640
hologram|홀로그램 원피스|움직일 때마다 색이 한 걸음 늦게 와.|cfe4ff,ffd0f0,9ff2e0,c5b0ff|headband ring.star:b|tiered lights:a hem.drop:b gems:t|880
astro|도시 우주복|창문 불빛이 별보다 가까워.|f4f6fb,ff8a3c,5b7fc4,9fe6f0|helmet band:t|puffer tanks:b quilt:b belt:t chest.moon:a|1200`
const campusPets=`
puppyvarsity|꼬마 과잠|형아 학교 구경 왔어요.|1f4f8f,fff6e2,f2b632,fffaf0|cap front.letter:t|jacket chest.star:a zip:t collar:t|260
napper|낮잠 이불|딱 오 분만 더. 정말로.|b9c7e6,fffaf0,f2b0be,ffd45e|night pom:t|robe quilt:t all.star:b|340
scholar|강아지 박사|멍멍학을 전공했습니다.|2a2f52,f3cf6a,fffaf0,b8433f|mortar tassels:t|cape clasp:t hem.star:t bow:b|720`
const cityPets=`
robopup|로봇 강아지|삐빅. 간식을 입력하세요.|dfe6ee,5b7fc4,ff8a3c,9fe6f0|helmet band:t|puffer belt:t chest.gem:a quilt:a|380
neonpup|네온 산책복|밤 산책은 내가 앞장설게.|2b2740,ff5fa8,54e6dc,ffe26a|beanie pom:t|hoodie stripes:t pockets:a chest.heart:t|460
taxipup|꼬마 택시|타세요! 요금은 쓰다듬기 한 번.|ffcf3f,3a3540,fffaf0,ef6a5a|cap band:t front.sun:a|vest checks:t chest.star:a|640`
export type Ware=SeasonOutfit&{isle:IsleId}
const list=(raw:string,isle:IsleId,season:number):Ware[]=>raw.trim().split('\n').map(line=>{
 const [id,name,note,dyes,hat,coat,fare]=line.split('|') as [string,string,string,string,string,string,string]
 const [color,trim,accent,second]=dyes.split(',').map(v=>parseInt(v,16)) as [number,number,number,number],miles=Number(fare)
 return {id,name,note,color,trim,accent,second,hat,coat,miles,wood:0,stock:[0,0,0,0],season,isle,grade:!miles||miles>700?3:miles>500?2:miles>350?1:0}
})
/** Season 6 sits after the four seasons, the ruby rail and the designer's own. */
export const isleClothes:readonly Ware[]=[...list(campus,'dankook',6),...list(city,'future-city',6)]
export const islePets:readonly (Ware&{ruby:number})[]=[...list(campusPets,'dankook',7),...list(cityPets,'future-city',7)].map(o=>({...o,ruby:0}))
