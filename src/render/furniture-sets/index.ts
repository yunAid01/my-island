import type {ThemeUse} from '../homes/theme-furniture.ts'
import type {Build} from './kit.ts'
import {forest} from './forest.ts'
import {hanok} from './hanok.ts'
import {ocean} from './ocean.ts'
import {play} from './play.ts'
import {space} from './space.ts'
import {sweets} from './sweets.ts'

// What the far islands sell arrives just after the island itself. A piece that
// is already standing in a room is filled in the moment it does.
let carved:readonly Build[]|undefined
export const islandSets=import('./islands.ts').then(m=>{carved=m.islands},()=>{})
const islands=Array.from({length:18},(_,i):Build=>(model,color)=>{
 let move=carved?.[i]!(model,color)
 if(!carved)void islandSets.then(()=>{move=carved?.[i]!(model,color)})
 return (u,t,dt)=>move?.(u,t,dt)
})
export const setBuilds:readonly Build[]=[...forest,...hanok,...sweets,...ocean,...space,...play,...islands]
const seat=(label:string,y:number,forward:number,say:string,pose?:'soak'):ThemeUse=>({label,seat:{y,forward,...(pose?{pose}:{})},say})
const turn=(label:string,off:string,say:string):ThemeUse=>({label,off,say})
const rug=(say:string)=>turn('러그 쓰다듬기','그만 쓰다듬기',say)
export const setUses:readonly ThemeUse[]=[
 seat('버섯에 앉기',.72,.05,'말랑한 버섯이 엉덩이를 받쳐 줘.'),turn('차 따르기','찻잔 내려놓기','숲 향이 나는 차야. 후후 불어 마셔.'),
 seat('그네 벤치 타기',.72,.1,'흔들흔들, 바람까지 불어오는 것 같아.'),seat('해먹에 눕기',.62,0,'하늘 대신 천장이지만 충분히 좋아.','soak'),
 turn('도토리 램프 켜기','도토리 램프 끄기','다람쥐 방처럼 아늑해졌어.'),seat('통나무 침대에 눕기',.84,.3,'나무 냄새가 솔솔. 금방 잠들겠어.','soak'),turn('책 고르기','책 꽂아 두기','나무가 책을 안고 있는 것 같아.'),
 turn('병풍 구경하기','그만 보기','나비가 꽃을 따라 네 폭을 날아가.'),turn('자개 비춰 보기','그만 보기','볼 때마다 무지개색이 달라져.'),seat('보료에 앉기',.3,.15,'에헴! 오늘은 내가 이 집 대감이야.'),
 turn('다과 집어 먹기','다과 아껴 두기','약과 하나, 꽃떡 하나. 하나만 더…'),turn('청사초롱 밝히기','청사초롱 끄기','붉고 푸른 빛이 방 안에 번져.'),turn('장독 열어 보기','장독 덮기','된장이 맛있게 익고 있어. 킁킁!'),
 seat('마카롱에 앉기',.65,.05,'바삭할 줄 알았는데 폭신해!'),seat('케이크 침대에 눕기',.99,.3,'꿈에서도 케이크를 먹을 것 같아.','soak'),seat('도넛 소파에 앉기',.53,.25,'가운데로 빠지지 않게 조심!'),
 turn('아이스크림 켜기','아이스크림 끄기','녹지 않는 아이스크림이라니.'),turn('책 고르기','책 꽂아 두기','책장은 먹으면 안 돼. 정말이야.'),turn('사탕 뽑기','사탕 넣어 두기','또르르… 오늘의 사탕은 민트 맛!'),turn('푸딩 흔들기','푸딩 멈추기','탱글탱글, 손이 자꾸 가.'),
 seat('조개 침대에 눕기',.86,.4,'진주가 된 기분이야.','soak'),seat('고래 소파에 앉기',.54,.25,'고래 등에 타고 바다로 출발!'),turn('해파리 램프 켜기','해파리 램프 끄기','둥실둥실, 방 안이 바닷속 같아.'),
 turn('책 고르기','책 꽂아 두기','배 안에 모험 이야기가 가득해.'),seat('튜브에 앉기',.42,.1,'오리야, 오늘은 거실로 가자!'),turn('등대 밝히기','등대 끄기','여기야, 여기! 길 잃지 마.'),
 turn('책 고르기','책 꽂아 두기','3, 2, 1… 우주 이야기 발사!'),seat('초승달에 앉기',.63,.1,'달이 살살 흔들어 줘.'),turn('토성 켜기','토성 끄기','고리가 천천히 돌고 있어.'),turn('별 보기','망원경 두기','저기 봐, 꾸익섬 모양 별자리야!'),
 turn('UFO 불 켜기','UFO 불 끄기','삐빅. 외계 친구가 차를 달래.'),seat('은하수 침대에 눕기',.88,.3,'별 하나, 별 둘… 쿨.','soak'),turn('텐트 불 켜기','텐트 불 끄기','우리만의 비밀 기지 완성!'),
 turn('오락 한 판 하기','전원 끄기','한 판만 더… 진짜 한 판만!'),turn('미끄럼틀 살펴보기','그만 보기','거실에 놀이터가 생겼어!'),seat('빈백에 푹 앉기',.53,.12,'아… 이제 못 일어나.'),
 turn('네온 켜기','네온 끄기','두근두근, 방 분위기가 확 달라졌어.'),turn('노래 부르기','노래 멈추기','다음 곡은 나야! 마이크 줘.'),
 rug('노란 꽃밭 한가운데 있는 기분.'),rug('하트가 바닥에 뿅.'),rug('발바닥이 간질간질해.'),rug('구름을 밟고 서 있어!'),rug('무지개 끝에는 우리 집이 있지.'),rug('곰돌이가 배를 내줬어. 고마워!'),
 {label:'책상에 앉기',seat:{y:.54,forward:.45,back:true},say:'선생님 몰래 쪽지 쓰는 중.'},turn('사물함 열기','사물함 닫기','까먹고 있던 간식이 나왔어!'),turn('트로피 비추기','불 끄기','함께 뛴 날들이 반짝여.'),turn('곰 쓰다듬기','그만 쓰다듬기','시험 전에 쓰다듬으면 행운이 온대.'),
 seat('지하철 의자에 앉기',.56,.2,'다음 역은, 우리 집. 우리 집입니다.'),turn('신호등 켜기','신호등 끄기','초록불일 때만 건너기!'),turn('자판기 켜기','자판기 끄기','덜컹! 시원한 게 나왔어.'),turn('야경 켜기','야경 끄기','창밖에 미래도시가 반짝여.'),
 turn('낚싯대 고르기','제자리에 두기','오늘은 어느 연못으로 갈까?'),turn('수조 불 켜기','수조 불 끄기','뻐끔뻐끔. 나랑 눈이 마주쳤어.'),turn('어탁 자랑하기','그만 보기','이만했다니까! 진짜로!'),turn('과잠 걸쳐 보기','다시 걸기','등이 따뜻해. 어깨도 넓어진 것 같아.'),seat('벚꽃 아래 앉기',.52,.15,'사월이 우리 집에만 남아 있어.'),
 seat('정류장에 앉기',.5,.18,'곧 도착: 거실행. 잠시만 기다려 주세요.'),seat('버스 침대에 눕기',.86,.3,'이번 정류장은 꿈나라, 꿈나라입니다.','soak'),turn('인형 뽑기','동전 아끼기','조금만 더… 아, 놓쳤다!'),turn('네온 켜기','네온 끄기','물고기가 벽에서 헤엄쳐.'),turn('관제탑 켜기','관제탑 끄기','꾸익 항공, 착륙을 허가합니다.')
]
