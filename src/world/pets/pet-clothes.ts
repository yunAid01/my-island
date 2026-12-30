import {bagOf,ruby,type Purse as MinePurse} from '../forge/mine.ts'
import {petCharmKinds,petClothesKinds,petGemKinds,petIsleKinds,petTeamKinds,petTrailKinds,type PetRack} from '../plaza/new-town-save.js'
import {rackOf} from './pet-looks.ts'
import {islePets} from '../far-isles/wares.ts'
import {petTeamKits} from './pet-team-kits.ts'
import type {SeasonOutfit} from '../wardrobe/season-clothes.ts'

// Ten sets a season for the pets, then the ruby cabinet. Written in the same
// pattern language as the islanders' season wardrobe. Only append.
// id | name | note | cloth,trim,accent,second | hat | clothes
const spring=`
ducky|노란 오리 우비|물웅덩이는 전부 내 거야!|ffd23f,fff7dc,f28a2e,5cb8d6|hood beak:a eyes:t|poncho belly:t pockets:a
sproutling|새싹 이름표옷|등원 첫날, 이름은 크게 말하기!|8fcf6a,fffbe6,3f8f4e,ffcf4a|cap sprout:a|tee chest.flower:b hemband:t
berrybib|딸기밭 멜빵|한 알만 먹는다더니 바구니가 비었네.|ef4f60,fff3ea,4f9d59,ffd45e|bonnet leaftop:a|overall chest.apple:c all.dot:t
bumble|아기 꿀벌|붕붕, 꿀 냄새 나는 쪽으로 출발!|ffc53d,4b3630,fff6df,8ed0e6|headband feelers:t|puffer stripes:t fairy:b
kiteday|방패연 저고리|바람이 불면 꼬리부터 신나.|fff6e6,4f7fc0,e4573d,ffcf4a|headband side.kite:a|robe hem.kite:a sash:t
pansy|제비꽃 원피스|풀밭에 앉으면 꽃인 줄 알아.|9c7fe0,fff4fb,ffcb52,6fb06a|petalhat side.flower:b|dress petals:t belt:a
postpup|꼬마 우체부|편지에 발도장도 찍어 드려요.|4fa7c4,fff7e2,d9563f,f2c04e|cap front.letter:t band:a|jacket bag:a buttons:b
butterwing|나비 정원 날개옷|꽃 위에 앉으려다 엉덩방아를 찧었대.|ffb1cf,fffaf0,8f7be6,6fd3c8|headband side.butterfly:a feelers:b|tutu butterfly:a petals:t
mooncherry|달밤 벚꽃 한복|꽃잎이 내려앉아도 털지 않을 거야.|ffd0dd,fffafc,d9638a,8fbf86|jokduri ring.flower:a tassels:t|hanbok petals:t hem.flower:a norigae:b
bloomking|꽃동산 임금님|행차하시니 민들레는 길을 비켜라!|7fbf79,fff3bd,f07fa6,b693e6|leafcrown ring.rose:a pearls:t|cape hem.rose:a vine:t clasp:b leaves:c`
const summer=`
sailorpup|꼬마 선원|배는 무섭지만 간식은 뱃머리에 있어.|f8fbff,3568a8,e4534b,ffd45e|sailor pom:a|tee stripes:t neckerchief:a
watermelon|수박 반 통|씨는 뱉는 거야. 삼키는 거 아니야!|ef5a63,2f8a4c,2c2a33,fff3e0|swimcap spots:a|tee hemband:t all.drop:a
floaty|오리 튜브|물에는 발끝만 담글 거야.|63c7e8,fff8e4,ffd23f,f08a3c|swimcap goggles:a|tee ring:a stripes:t
froggy|개구리 튜닉|팔짝! 오늘은 세 칸이나 뛰었어.|7cc850,f4ffd6,3f8a3c,ffb3c4|hood eyes:t|hoodie belly:t pockets:a
sundae|바닐라 아이스크림|코끝에 묻은 건 나중에 먹으려고.|fff3dc,f6a8bf,8a5637,e23d52|scoop drip:t top.candy:b|tee drip:t chest.popsicle:a
pineapup|파인애플|껍질은 까칠, 속은 달콤. 딱 나잖아!|ffc936,b97b22,3f9150,fff1b8|pineapple leaftop:a|puffdress quilt:t
hulapup|훌라 꽃목걸이|파도 소리에 맞춰 꼬리도 살랑.|ff8f6b,fff0c8,3f9d5c,f25f8e|headband ring.flower:t|tutu stalks:a beads:t hem.flower:b
sharkbite|아기 상어|앙! 하고 물었는데 솜사탕이었어.|6d9cc2,f4fbff,e4657b,35506b|hood eyes:t|wetsuit belly:t zip:a
jellymoon|달빛 해파리|둥둥 떠다니다 잠드는 게 특기야.|bcd0ff,f7f2ff,ef9ee0,8ff0e6|jelly tentacles:a pearls:b|tiered tentacles:a lights:b hem.drop:b
dragonking|용궁 꼬마 임금|거북이 선생님, 오늘 숙제는 없지요?|1b7384,f2d27a,64dccf,f5907a|crown points:t ring.shell:b gems:a|dopo scales:a braid:t hem.wave:t sash:b`
const autumn=`
chestnut|알밤 조끼|가시는 벗고 왔으니 안아도 돼.|a4683c,ffe6bf,6d4329,e7a24f|nut stem:t|vest chest.chestnut:c buttons:t
persimmon|홍시 니트|말랑말랑할 때가 제일 맛있대.|f5803e,fff0d8,4f8f4c,ffcf57|beanie calyx:a|knit chest.persimmon:c hemband:t
foxtrot|여우 망토|꼬리가 두 개라서 두 배로 살랑거려.|e8803a,fff5e4,6a3d28,f3c04e|hood fox:t|cape foxtail:t clasp:b
bookworm|책벌레 카디건|그림책은 냄새로 고르는 거야.|7a5a8c,ffeccd,d99a3f,4f8f7d|beret side.book:a|cardigan argyle:t buttons:a
hedgie|고슴도치|따끔할까 봐 살살 걸어 다녀.|8c6748,ffe9cb,d9543f,5f9a55|hood spikes:c side.apple:a|hoodie spikes:c belly:t
mushroomy|점박이 버섯|비 온 다음 날엔 친구가 늘어나 있어.|dc4a3f,fff4e2,f0c987,6f9a5c|mushroom spots:t|dress frill:t all.dot:t
scarecrow|허수아비 견습생|참새랑 친해져서 큰일 났어.|c79b4b,6b4a30,d85a3c,5a86b0|straw stalks:t patch:a|overall patches:a stalks:t rope:t
pumpkinpie|호박 파이|속은 따뜻하고 향은 계피야.|f08a2c,fff0cf,5a9048,7a4a86|nut pumpkin:c stem:a|puffdress pumpkin:c lace:t
moonrabbit|한가위 달토끼|절구는 무거우니까 구경만 할게.|fff4e4,e7b84a,7f8fd0,e58ea5|jokduri bunny:t front.moon:b|hanbok moonback:t all.star:t norigae:b hem.cloud:a
mapleking|단풍 숲의 왕|낙엽 밟는 소리로 신하들을 부르지.|b8432f,f3c767,6b7f3a,ffe9c2|crown antler:t ring.maple:a points:t|cape fleece:t hem.maple:t vine:a clasp:b leaves:a`
const winter=`
mittenpup|벙어리장갑 스웨터|장갑이 두 짝인데 발은 네 개야.|d9534f,fff6e6,4f8fae,f2c04e|beanie pom:t|knit mittens:a hemband:t
tangerine|귤 상자|아랫목에서 하나만 더 까먹자.|ff9a35,fff3d6,4f9d59,ffd45e|beanie top.leaf:a dimples:t|hoodie chest.orange:t
snowpup|눈강아지|안으면 녹을까 봐 살짝만 안아 줘.|fdfdff,cfe4f5,e2703a,d9484f|top carrot:a|tee coal:c scarf:b
penguin|아기 펭귄|뒤뚱뒤뚱, 넘어진 거 아니고 미끄럼이야.|34435f,fffdf6,f5a531,8fd0ec|hood beak:a eyes:t|puffer belly:t
cocoa|코코아 잠옷|마시멜로는 꼭 세 개.|8a5a44,fff1dd,f0b0b8,e9c274|night pom:t|cardigan all.dot:t chest.mug:t
polar|북극곰 외투|껴안는 순간 겨울잠이 시작돼.|f6f3ec,cdbfae,6b7f94,f2a7b5|hood bear:t|puffer fur:c belly:t beartail:c
gingerpup|진저브레드|창문에 붙은 사탕은 먹지 말랬는데.|b97440,fffaf0,e2484f,5aa568|cookiecap icing:t side.candy:a|dress icing:t chest.gumdrop:a
rudolph|썰매 끄는 루돌프|코가 빨간 건 추워서가 아니야.|96603f,fff0dc,d63d3d,e9bd4a|ushanka antler:t rednose:a|coat bells:b fur:t scarf:a
seolbok|설빔 때때옷|세배는 엎드리면 되는 거 맞지?|d94a58,f6d679,2f7f7a,fff6e4|ayam gems:t tassels:a ring.plum:b|hanbok goldleaf:t hem.plum:t braid:t norigae:a
auroraprince|오로라 임금님|북쪽 하늘에서 망토를 빌려 왔어.|2f3f86,a5f2d5,d8a0f2,f3d774|crown points:t ring.star:t gems:a|cape auroras:t all.star:b fur:t clasp:b`
const gems=`
princess|첫 무도회 공주님|유리 구두 대신 말랑한 발바닥이야.|ffc4dc,fffaff,e2527f,f3d27a|tiara points:t gems:a pearls:t|gown lace:t hem.rose:a backbow:a gems:b
angel|아기 천사|구름을 한 번 밟고 온 발이야.|ffffff,eaf2ff,f4cf73,bcd7ff|tiara pearls:a|tutu lace:t belt:a pearls:a
shortcake|딸기 생크림 케이크|촛불은 불어도 되는데 먹으면 안 돼.|fff6ea,ffb9c9,e5394f,d9a566|beret|puffdress drip:t hem.dot:a
unicorn|별빛 유니콘|달리면 무지개가 조금 늦게 따라와.|fbf5ff,cbb3ff,ffb0d6,8fe3ef|headband ring.star:b|coat bow:a hem.star:t bells:b
mermaid|인어 공주님|꼬리로 물결을 톡톡, 인사하는 중.|6fd0c8,eafff8,b796ee,ffd98a|tiara coral:c pearls:t|mermaid scales:c hem.wave:a pearls:t
fairyqueen|나비 요정 여왕|날갯짓 한 번에 꽃이 백 송이 피어.|c9a6ff,fff4ff,ff9ecb,8fe6d0|leafcrown side.butterfly:a pearls:t|tutu petals:t hem.flower:a vine:b`
export type PetOutfit=SeasonOutfit&{ruby:number}
const grades=[0,0,0,0,1,1,1,2,2,3] as const
// Plain sets take miles or a basket from the garden in turn, the finest both.
const fares=[180,520,1300,3200],loads=[[1,4],[4,10],[8,26],[16,48]] as const
const gemFares=[4,3,3,4,5,6] as const
const sets:PetOutfit[]=[spring,summer,autumn,winter,gems].flatMap((list,season)=>list.trim().split('\n').map((line,n)=>{
 const [id,name,note,dyes,hat,coat]=line.split('|') as [string,string,string,string,string,string]
 const [color,trim,accent,second]=dyes.split(',').map(v=>parseInt(v,16)) as [number,number,number,number]
 const look={id,name,note,color,trim,accent,second,hat,coat,season}
 if(season===4)return {...look,grade:4,miles:0,wood:0,stock:[0,0,0,0],ruby:gemFares[n]!}
 const grade=grades[n]!,both=grade===3,buy=both||(n+season)%2===0,stock=[0,0,0,0],[wood,load]=loads[grade]!
 if(!buy||both){stock[(season+n)%4]!+=Math.ceil(load*.6);stock[(season+n+1)%4]!+=Math.floor(load*.4)}
 return {...look,grade,miles:buy?fares[grade]!+n*20:0,wood:!buy||both?wood:0,stock,ruby:0}
}))
// The three charms keep their numbers, so those places stay empty here.
islePets.forEach((o,i)=>{sets[petClothesKinds+petGemKinds+petCharmKinds+i]=o})
sets.push(...petTeamKits)
export const petClothes:readonly PetOutfit[]=sets
export const petTrails=[
 {id:'heart',name:'하트 퐁퐁',note:'지나간 자리마다 작은 하트가 톡톡 떠올라.',ruby:1},
 {id:'petal',name:'벚꽃 산책',note:'걸음마다 꽃잎이 팔랑팔랑 내려앉아.',ruby:2},
 {id:'star',name:'별가루 발자국',note:'밤길도 환하게 반짝이는 별가루야.',ruby:2},
 {id:'bubble',name:'무지개 방울',note:'동글동글 떠오르다 퐁 하고 터져.',ruby:3}
] as const
if(petClothes.length!==petClothesKinds+petGemKinds+petCharmKinds+petIsleKinds+petTeamKinds||petTrails.length!==petTrailKinds)throw Error('pet wardrobe does not match its save shape')

type Purse=MinePurse&{wood:number,stock:number[],petRack?:PetRack}
export const rubies=(s:Purse)=>bagOf(s).ores[ruby]!
export function petShort(s:Purse,n:number){
 const o=petClothes[n]!
 return {miles:s.miles<o.miles,wood:s.wood<o.wood,stock:o.stock.map((k,i)=>(s.stock[i]??0)<k),ruby:rubies(s)<o.ruby}
}
const payRuby=(s:Purse,n:number)=>{if(!n)return;const bag=bagOf(s);bag.ores[ruby]!-=n;s.mine=bag}
export function buyPetClothes(s:Purse,n:number):''|'owned'|'short'|'bad'{
 const o=petClothes[n];if(!o)return 'bad'
 const rack=rackOf(s);if(rack.owned.includes(n))return 'owned'
 const lack=petShort(s,n);if(lack.miles||lack.wood||lack.ruby||lack.stock.some(Boolean))return 'short'
 s.miles-=o.miles;s.wood-=o.wood;o.stock.forEach((k,i)=>{if(k)s.stock[i]!-=k});payRuby(s,o.ruby)
 rack.owned.push(n);s.petRack=rack
 return ''
}
export function buyPetTrail(s:Purse,n:number):''|'owned'|'short'|'bad'{
 const o=petTrails[n];if(!o)return 'bad'
 const rack=rackOf(s);if(rack.trails.includes(n))return 'owned'
 if(rubies(s)<o.ruby)return 'short'
 payRuby(s,o.ruby);rack.trails.push(n);rack.trail=n;s.petRack=rack
 return ''
}
export function usePetTrail(s:{petRack?:PetRack},n:number){
 const rack=rackOf(s);if(n!==-1&&!rack.trails.includes(n))return false
 rack.trail=n;s.petRack=rack;return true
}
