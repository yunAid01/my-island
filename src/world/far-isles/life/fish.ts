import type {IsleId} from '../../station-lines.ts'
import {pondFish} from './pond-fish.ts'

export type Water='pond'|'sea'
export type Spot='falls'|'lotus'|'reed'|'deep'
export type Rank='common'|'rare'|'legend'
/** cm: smallest and largest. night: only after dark; day: only in daylight. */
export type IsleFish={id:string,isle:IsleId,water:Water,name:string,rank:Rank,color:number,cm:readonly [number,number],miles:number,note:string,when?:'day'|'night',spot?:Spot}
const list=(isle:IsleId,water:Water,rows:readonly (readonly [string,string,Rank,number,number,number,number,string,('day'|'night')?])[]):IsleFish[]=>
 rows.map(([id,name,rank,color,lo,hi,miles,note,when])=>({id,isle,water,name,rank,color,cm:[lo,hi],miles,note,...(when?{when}:{})}))

// Names steer the drawing too: the last word picks the body, the first the paint.
export const isleFish:readonly IsleFish[]=[
 ...list('dankook','pond',[
  ['crucian','캠퍼스 붕어','common',0xc9a24b,14,32,12,'강의실 창문 쪽으로만 헤엄친다. 청강생인 듯.'],
  ['minnow','새내기 송사리','common',0x8fc7d8,5,11,9,'떼로 몰려다니다가 오티가 끝나면 흩어진다.'],
  ['catfish','시험기간 메기','common',0x6b5a4c,30,72,18,'눈 밑이 늘 거뭇하다. 밤에 더 잘 문다.','night'],
  ['trout','폭포 송어','common',0x9db8a0,22,48,16,'폭포공원 물살을 거슬러 오르는 게 취미.'],
  ['petal','벚꽃 금붕어','rare',0xf59ab8,12,26,70,'봄날의 캠퍼스가 비늘에 그대로 남았다.','day'],
  ['bearcarp','곰상 잉어','rare',0x8a5a3a,48,95,95,'곰상 앞에서 소원을 빌면 문다는 소문이 있다.'],
  ['gradcarp','황금 학사모 용어','legend',0xf2c23e,90,160,420,'졸업하는 해에 딱 한 번 만난다는 전설의 물고기.']
 ]),
 ...list('dankook','sea',[
  ['mackerel','등굣길 고등어','common',0x4c83b6,20,42,14,'아침마다 부두에서 캠퍼스 쪽으로 달려간다.'],
  ['flounder','늦잠 가자미','common',0xb59a74,24,50,18,'바닥에 붙어서 오 분만 더를 외친다.'],
  ['bream','교표 돔','rare',0x2e63b8,34,70,90,'옆구리 무늬가 어쩐지 학교 배지를 닮았다.'],
  ['eel','통학열차 장어','rare',0x3a6f8f,60,140,110,'길고 곧다. 문 닫히기 직전에만 문다.','night'],
  ['ray','만점 가오리','legend',0x5a6fd0,110,210,460,'등에 동그라미가 가득하다. 틀린 문제가 없다.']
 ]),
 ...list('future-city','pond',[
  ['neon','네온 송사리','common',0x3fd8c8,4,10,11,'간판 불빛을 먹고 산다.'],
  ['solar','태양판 붕어','common',0x3f5f9c,16,34,15,'햇볕을 쬐면 조금 빨라진다.','day'],
  ['battery','배터리 메기','common',0x7fae4a,32,76,20,'수염 끝에서 찌릿. 고무장갑을 추천한다.'],
  ['glass','유리 빙어','common',0xb8e2f0,8,15,13,'속이 훤히 보여서 거짓말을 못 한다.'],
  ['subway','노선도 구피','rare',0xef6f5a,6,12,80,'꼬리의 줄무늬를 따라가면 환승역이 나온다.'],
  ['holo','홀로그램 금붕어','rare',0xd27be8,14,30,105,'보는 각도마다 색이 다르다.','night'],
  ['volt','번개 용어','legend',0xffe04a,95,170,450,'하천 전체를 밝힐 만큼 반짝인다.']
 ]),
 ...list('future-city','sea',[
  ['signal','신호등 복어','common',0xf2a03a,14,30,17,'빨강일 때 건드리면 부푼다.'],
  ['sardine','출근길 정어리','common',0x86a6bd,10,22,12,'여덟 시만 되면 한 방향으로 몰린다.'],
  ['tunnel','지하철 장어','rare',0x4f5b78,70,160,115,'몸이 여섯 칸으로 나뉘어 보인다.'],
  ['mirror','미러볼 해마','rare',0xc9d3e6,12,24,90,'빙글빙글 돌며 온 바다에 별을 뿌린다.','night'],
  ['galaxy','은하 고래상어','legend',0x2f3f8f,320,620,520,'등에 별자리를 지고 다니는 부두의 주인.']
 ]),
 ...pondFish
]
const chance:Record<Rank,number>={common:1,rare:.2,legend:.035}
/** What bites here. A longer dry spell makes a rare fish a little likelier. */
export function bite(isle:IsleId,water:Water,night:boolean,dry:number,random=Math.random,spot?:Spot,rare=0){
 const here=isleFish.filter(f=>f.isle===isle&&f.water===water&&(!f.when||(f.when==='night')===night)&&(!f.spot||f.spot===spot))
 const luck=1+Math.min(12,dry)*.18+rare*5,weight=(f:IsleFish)=>chance[f.rank]*(f.rank==='common'?1:luck)*(f.spot?2:1)
 let roll=random()*here.reduce((n,f)=>n+weight(f),0)
 const kind=here.find(f=>(roll-=weight(f))<0)??here[0]!
 const u=random(),[lo,hi]=kind.cm
 return {kind,cm:Math.round((lo+(hi-lo)*u*u*(u<.5?1.2:1))*10)/10}
}
/** A bigger one is worth up to half as much again. */
export const fishMiles=(f:IsleFish,cm:number)=>Math.round(f.miles*(1+.5*Math.max(0,Math.min(1,(cm-f.cm[0])/(f.cm[1]-f.cm[0])))))
