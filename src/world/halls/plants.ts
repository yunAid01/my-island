import type {Region} from '../land/terrain.ts'
// Seeds sold island by island. The place in this list is what a save holds, so
// new plants only ever go at the end, together with `plantKinds` in save.js.
export type Rarity='common'|'rare'|'legend'
export type Plant={kind:number,region:Region,name:string,rarity:Rarity,price:number,minutes:number,girth:number,note:string}
export const rarityName:Record<Rarity,string>={common:'보통',rare:'희귀종',legend:'전설종'}
export const firstBloom:Record<Rarity,number>={common:30,rare:200,legend:700}
const terms:Record<Rarity,{minutes:number}>={common:{minutes:20},rare:{minutes:120},legend:{minutes:360}}
type Row=readonly [name:string,note:string,price:number,girth?:number]
const shelf:readonly (readonly [Region,readonly [Row,Row,Row,Row,Row]])[]=[
 ['home',[['꾸익 튤립','꾸익이 코처럼 동그란 분홍 튤립.',30],['복슬 목화','만지면 복슬이 볼처럼 폭신해.',35],['꼬마 해바라기','아침마다 해 쪽으로 고개를 돌려.',40],['황금 네잎클로버','네 잎이 모두 금빛이면 행운도 네 배.',400],['꾸익 벚나무','한 번 피면 온실에 꽃비가 내려.',1500,.62]]],
 ['lava',[['불꽃 금잔화','꽃잎 끝이 모닥불처럼 일렁여.',45],['현무암 다육이','뜨거운 돌 틈에서 물을 아껴 마셔.',45],['숯불 맨드라미','밤에 보면 숯이 타는 것 같아.',50],['용암 백합','꽃잎 줄기를 따라 용암빛이 흘러.',450],['불사조 깃꽃','백 년에 한 번 깃털 모양으로 핀대.',1800,.52]]],
 ['sky',[['구름 초롱꽃','바람이 불면 작은 종소리가 나는 듯해.',45],['바람 소나무','늘 한쪽으로 몸을 기울이고 있어.',60,.52],['솜구름 민들레','씨앗이 구름처럼 둥실 떠다녀.',40],['무지개 붓꽃','꽃잎마다 무지개 색이 하나씩.',450],['번개 난초','천둥 치는 밤에만 꽃대가 올라와.',1800]]],
 ['ice',[['눈꽃 풀','잎 끝에 눈 결정이 맺혀.',45],['서리 가문비','한여름에도 하얀 서리를 이고 있어.',60,.56],['얼음 수선화','얼음을 깨고 가장 먼저 피는 꽃.',45],['푸른 빙하장미','빙하 깊은 곳의 파란색 그대로.',480],['오로라 튤립','꽃잎 빛깔이 북쪽 하늘처럼 번져.',1800]]],
 ['amazon',[['빗방울 고사리','돌돌 말린 새순이 귀여워.',45],['정글 난초','나무 그늘에서 몰래 피는 분홍 난초.',50],['무지개 브로멜리아드','잎 가운데에 빗물을 모아 둬.',50],['유령 난초','잎도 없이 하얀 꽃만 떠 있는 듯해.',480],['타이탄 아룸','세상에서 손꼽히게 큰 꽃. 냄새는 비밀!',2000,.6]]],
 ['deep',[['산호빛 갯꽃','바닷바람에도 끄떡없는 산호색 꽃.',45],['바다 담쟁이','물결처럼 구불구불 감아 올라가.',45],['말미잘 국화','꽃잎이 물속처럼 살랑거려.',50],['진주 수련','꽃 한가운데에 진주가 들어 있어.',480],['심해 등불꽃','깜깜한 곳에서 스스로 불을 켜.',1900]]],
 ['desert',[['햇빛 선인장','두 팔 번쩍! 머리에 노란 꽃.',50],['황금 아카시아','노란 방울꽃이 가지마다 조롱조롱.',60,.56],['사막 장미','통통한 줄기에 물을 저장해.',50],['밤의 여왕 선인장','하룻밤만 활짝 피는 하얀 꽃.',480],['신기루 용설란','꽃대가 신기루처럼 높이 솟아.',1900,.52]]],
 ['squirrel',[['도토리 참나무','다람쥐가 묻고 잊어버린 도토리에서.',60,.56],['다람쥐 양치','꼬리처럼 둥글게 말린 양치.',45],['가을 코스모스','가는 줄기로도 바람을 잘 견뎌.',40],['황금 단풍나무','단풍이 모두 금화처럼 반짝여.',480,.56],['천년 버섯나무','천 년 묵은 그루터기에 핀 버섯.',2000,.6]]],
 ['moon',[['초승달 은방울꽃','방울마다 달빛이 한 방울씩.',50],['별자리 수국','작은 꽃을 이으면 별자리가 돼.',55],['달빛 등나무','보랏빛 꽃송이가 커튼처럼 늘어져.',60,.52],['월하미인','달이 뜬 밤에만 만나는 하얀 꽃.',500],['은하수 나무','가지 끝에 별이 열리는 나무.',2200,.62]]]
]
const ranks:readonly Rarity[]=['common','common','common','rare','legend']
export const plants:readonly Plant[]=shelf.flatMap(([region,rows],r)=>rows.map(([name,note,price,girth=.4],i)=>({kind:r*5+i,region,name,note,price,girth,rarity:ranks[i]!,...terms[ranks[i]!]})))
export const plantsOf=(region:Region)=>plants.filter(p=>p.region===region)
