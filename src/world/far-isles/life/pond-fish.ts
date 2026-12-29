import type {IsleFish,Spot} from './fish.ts'
type Row=readonly [string,string,IsleFish['rank'],number,number,number,number,string,('day'|'night')?]
const rows=(isle:IsleFish['isle'],water:IsleFish['water'],list:readonly Row[],spot?:Spot):IsleFish[]=>
 list.map(([id,name,rank,color,lo,hi,miles,note,when])=>({id,isle,water,name,rank,color,cm:[lo,hi],miles,note,...(when?{when}:{}),...(spot?{spot}:{})}))

// Every pond of 단국섬 has neighbours that live nowhere else. Added after the
// first album, so the older ids and their places in it never move.
export const pondFish:readonly IsleFish[]=[
 ...rows('dankook','pond',[
  ['rainbow','무지개 송어','rare',0xe58ac0,30,60,100,'폭포에 해가 비치는 날에만 색을 다 꺼낸다.','day'],
  ['mistcarp','물안개 잉어','rare',0xbfd6dc,50,98,120,'폭포 물보라 뒤에서 나타났다 사라진다.','night'],
  ['fallking','폭포를 오른 용어','legend',0x2fa7a0,110,190,520,'한 번에 끝까지 올라갔다고 한다. 재수강 없이.'],
  ['trout','폭포 송어','common',0x9db8a0,22,48,16,'폭포공원 물살을 거슬러 오르는 게 취미.'],
 ],'falls'),
 ...rows('dankook','pond',[
  ['lilyfry','연잎 송사리','common',0x67ab69,4,10,12,'비가 오면 연잎 밑으로 다 같이 들어간다.'],
  ['lotusbream','수련 디스커스','common',0xd66db8,12,24,22,'꽃인 줄 알고 벌이 따라다닌다.','day'],
  ['tutu','발레복 금붕어','rare',0xffb0c8,14,28,95,'무용과 연습실 음악이 들리면 돈다.'],
  ['moonlily','달빛 베타','rare',0x7a8df0,8,16,115,'달이 뜨면 지느러미가 두 배로 커진다.','night'],
  ['queenlotus','연꽃 여왕 잉어','legend',0xf7a5bd,90,150,480,'지나간 자리마다 꽃봉오리가 열린다.']
 ],'lotus'),
 ...rows('dankook','pond',[
  ['mudloach','갈대밭 미꾸리','common',0x8a7a4a,10,22,14,'잡았다 싶으면 이미 없다. 출석도 그렇다.'],
  ['mandarin','모눈종이 쏘가리','common',0xb99a3f,22,52,24,'무늬 간격이 정확히 오 밀리미터.'],
  ['heron','왜가리 가아','rare',0x6f8f7a,60,120,110,'왜가리인 척 서 있다가 들킨다.'],
  ['firefly','반딧불 메기','rare',0xc3f24a,30,66,125,'수염 끝에 불이 두 개. 야간 자율 학습 중.','night'],
  ['oldreed','백 년 묵은 메기','legend',0x4a5a3c,130,210,500,'이 학교 전설을 전부 직접 보았다.']
 ],'reed'),
 ...rows('dankook','pond',[
  ['pebble','조약돌 망둑','common',0x935337,8,18,13,'돌인 척을 너무 잘해서 졸업을 못 했다.'],
  ['mintchar','민트초코 송어','common',0x6fd0b0,24,50,24,'좋아하는 쪽과 싫어하는 쪽이 반반.'],
  ['crystal','수정 아로와나','rare',0x9fe0ee,50,95,130,'비늘에 시험 답이 비친다는 헛소문이 있다.'],
  ['ghostexam','족보 유령 가오리','rare',0x8875ff,40,90,135,'몇 년도 문제인지 아무도 모른다.','night'],
  ['deepprof','심연의 실러캔스 교수','legend',0x273773,120,200,560,'정년이 삼억 년 남았다.']
 ],'deep'),
 ...rows('dankook','sea',[
  ['cap','학사모 복어','common',0x39406b,12,28,20,'부풀면 모자가 벗겨진다.'],
  ['festival','축제날 정어리','common',0xf2a65a,10,20,13,'한 마리가 뛰면 전부 뛴다.'],
  ['blazer','과잠 청새치 가아','rare',0x1f4f8f,120,220,140,'옆구리 줄무늬가 두 줄. 선배일지도.','day'],
  ['nightstudy','밤샘 아귀','rare',0x3d3550,40,90,130,'이마의 등불은 도서관 스탠드.','night'],
  ['homecoming','홈커밍 고래상어','legend',0x3f6fb0,340,640,600,'해마다 한 번, 모교 앞바다로 돌아온다.']
 ]),
 ...rows('future-city','pond',[
  ['stream','탄천 피라미','common',0x9fc4a0,8,16,12,'산책하는 강아지에게 인사를 한다.'],
  ['card','교통카드 돔','common',0x3f9a8c,16,34,22,'지나가면 삑 소리가 난다.'],
  ['wifi','와이파이 구피','rare',0x5fa8f0,5,11,100,'꼬리가 세 칸이면 잘 터진다.'],
  ['cherrybus','막차 장어','rare',0xe2a52f,70,130,125,'놓치면 내일 첫차까지 기다려야 한다.','night'],
  ['chrome','크롬 철갑 잉어','legend',0xd0d8e4,100,180,540,'비늘에 도시가 통째로 비친다.']
 ]),
 ...rows('future-city','sea',[
  ['drone','드론 가오리','common',0x8f9fb8,30,60,24,'배달 중이라 바쁘다고 한다.'],
  ['bulb','전구 초롱어','common',0xffd45e,14,30,21,'여덟 시간마다 갈아 끼운다.','night'],
  ['jelly','네온 리본 장어','rare',0xff5fa8,60,120,130,'간판 글씨처럼 구부러진다.','night'],
  ['satellite','인공위성 복어','rare',0xc4ccd4,20,44,125,'하루에 섬을 열여섯 바퀴 돈다.'],
  ['aurora','오로라 고래상어','legend',0x5fd3c8,360,660,640,'지나가면 부두의 전등이 전부 숨을 죽인다.','night']
 ])
]
