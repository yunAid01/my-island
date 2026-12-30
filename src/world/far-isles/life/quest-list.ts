import type {IsleId} from '../../travel/station-lines.ts'
import {moreQuests} from './more-quests.ts'

export type Deed='fish'|'rare'|'foe'|'boss'|'visit'|'eat'|'lap'|'dash'|'memory'|'subway'|'drive'|'deliver'|'taxi'|'chase'|'buy'|'bus'
/** id narrows the deed: a fish, a monster, a place, a pace. */
export type Goal={do:Deed,id?:string,n:number,text:string,at?:readonly [number,number]}
export type Quest={id:string,isle:IsleId,from:string,name:string,ask:string,done:string,goals:readonly Goal[],miles:number,after?:string,daily?:true,gift?:{kind:'cloth'|'ride',id:string,name:string}}
const g=(does:Deed,n:number,text:string,id?:string,at?:readonly [number,number]):Goal=>({do:does,n,text,...(id?{id}:{}),...(at?{at}:{})})

export const quests:readonly Quest[]=[
 // 박학다 교수님의 수업: six lessons in a row, then a new assignment every day.
 {id:'roll-call',isle:'dankook',from:'professor',name:'1교시: 출석 체크',ask:'오, 새로 온 학생이군! 나는 이 섬에서 모든 과목을 가르치는 박학다 교수라네.|첫 수업은 간단해. 정문과 분수광장, 범정관을 네 발로, 아니 두 발로 밟고 오게.',done:'출석 완료! 길을 아는 사람은 지각하지 않지. 아마도.',
  goals:[g('visit',1,'정문 지나가기','gate',[-237,383]),g('visit',1,'분수광장 가기','fountain',[-187,272]),g('visit',1,'범정관 앞에 서기','main',[-150,214])],miles:80},
 {id:'lunch-class',isle:'dankook',from:'professor',after:'roll-call',name:'2교시: 학식학 개론',ask:'배가 고프면 아무 말도 들리지 않는 법.|혜당관 학생식당에서 오늘의 학식을 한 그릇 먹고 오게. 맛있으면 A일세.',done:'국물까지 비웠군. 이론과 실습이 모두 훌륭해!',
  goals:[g('eat',1,'혜당관에서 학식 먹기',undefined,[-30,98])],miles:90},
 {id:'field-trip',isle:'dankook',from:'professor',after:'lunch-class',name:'3교시: 현장 학습',ask:'교실에서만 배우면 등이 굽는다네.|폭포공원 연못이나 부두에서 물고기 세 마리를 관찰하고 오게. 관찰이란 물론 낚시지.',done:'젖은 소매가 바로 공부한 증거일세.',
  goals:[g('fish',3,'단국섬에서 물고기 잡기',undefined,[215,110])],miles:140},
 {id:'homework',isle:'dankook',from:'professor',after:'field-trip',name:'4교시: 과제가 도망갔다',ask:'큰일이야! 채점하던 과제들이 발이 달려 도망갔다네.|과제 더미 세 뭉치와 알람시계 두 개를 잡아 주게. 다치지는 않아. 종이별이 될 뿐이지.',done:'채점은… 별점으로 하지. 자네는 별 다섯 개!',
  goals:[g('foe',3,'과제 더미 잡기','papers',[-60,120]),g('foe',2,'도망가는 알람시계 잡기','clock',[-187,272])],miles:180},
 {id:'essay',isle:'dankook',from:'professor',after:'homework',name:'5교시: 추억학 리포트',ask:'성적표는 잊어도 그날의 냄새는 못 잊는 법이라네.|섬 곳곳에 두고 간 추억 네 개를 찾아오게. 반짝이는 물건을 살펴보면 돼.',done:'이건 채점할 수 없는 리포트군. 만점이 모자라.',
  goals:[g('memory',4,'추억의 물건 찾기',undefined,[-228,366])],miles:220},
 {id:'final',isle:'dankook',from:'professor',after:'essay',name:'기말고사: 대마왕 등장',ask:'드디어 기말고사일세. 문제는 하나.|노천마당에 나타난 기말고사 대마왕을 통과하게. 크게 휘두를 땐 옆으로 비켜서고!',done:'합격! 이 과잠은 여기 학생이라는 증명일세. 어깨를 펴게!',
  goals:[g('boss',1,'기말고사 대마왕 물리치기','bookking',[-91,-14])],miles:400,gift:{kind:'cloth',id:'varsity',name:'단국섬 과잠'}},
 {id:'daily-class',isle:'dankook',from:'professor',after:'roll-call',daily:true,name:'오늘의 과제',ask:'매일 조금씩! 그게 공부의 전부라네.|오늘 과제는 이걸세. 해 지기 전에 하면 더 좋고.',done:'성실함은 재능보다 오래가지. 내일 또 보세!',goals:[],miles:110},
 {id:'crew-test',isle:'dankook',from:'beomjin',name:'DKRC 가입 테스트',ask:'DKRC에 온 걸 환영해! 우리는 대운동장에서 같이 뛰는 사람들이야.|수다 조깅으로 한 바퀴만 같이 뛰어 보자. 빠른 것보다 같이 들어오는 게 중요해.',done:'이제 너도 DKRC! 다음엔 더 신나게 뛰자.',
  goals:[g('lap',1,'DKRC와 대운동장 한 바퀴',undefined,[396,46])],miles:120},
 {id:'crew-five',isle:'dankook',from:'beomjin',after:'crew-test',name:'함께 다섯 바퀴',ask:'같이 뛴 바퀴가 쌓이면 옷이 생긴다는 전설이 있어.|DKRC와 다섯 바퀴를 채워 봐!',done:'전설이 진짜였지? 이 러닝복 입고 뛰면 바람도 비켜 가.',
  goals:[g('lap',5,'DKRC와 뛴 바퀴',undefined,[396,46])],miles:260,gift:{kind:'cloth',id:'dkrc',name:'DKRC 러닝복'}},
 {id:'nap-guard',isle:'dankook',from:'taeyoung',name:'낮잠을 지켜 줘',ask:'하아암. 잔디 연구 중인데 알람시계들이 자꾸 시끄럽게 해.|세 개만 조용히 시켜 주라. 부탁이야.',done:'고마워… 이제 진짜 연구한다… 쿨.',goals:[g('foe',3,'알람시계 재우기','clock',[-187,272])],miles:130},
 {id:'campus-dash',isle:'dankook',from:'seoyeon',name:'강의 시작 3분 전',ask:'정문에서 도서관까지, 지각 직전의 마음으로 달려 볼래?|깃발을 차례대로 지나면 돼. 달리기는 핑계고 풍경이 진짜야.',done:'지각 면했다! 내리막에서 웃는 거 다 봤어.',
  goals:[g('dash',1,'정문에서 강의실까지 달리기',undefined,[-232,374])],miles:150},
 // 미래도시: getting about, helping out, and one chase that ends in laughter.
 {id:'first-ride',isle:'future-city',from:'station',name:'첫 승차',ask:'띠리리! 처음 오신 승객이군요.|중앙역 지하철을 타고 도시를 한 번 둘러보세요. 창가 자리를 추천합니다.',done:'승차 기록 완료! 띠리의 단골 명단에 올렸습니다.',goals:[g('subway',1,'지하철 타기',undefined,[50,-31])],miles:90},
 {id:'bus-tour',isle:'future-city',from:'station',after:'first-ride',name:'버스 노선 외우기',ask:'지하철은 졸업! 이제 버스를 탈 차례예요.|24번, 40번, 720-3번, 700번, 마을버스까지 있어요. 버스를 타고 정류장 세 곳을 지나 보세요.',done:'삑! 환승입니다. 이제 노선도 없이도 다니겠네요.',goals:[g('bus',3,'버스 타고 정류장 지나기')],miles:140},
 {id:'license',isle:'future-city',from:'station',after:'first-ride',name:'도로 연수',ask:'이 도시의 차는 모두 함께 쓰는 차랍니다. 손을 들면 세워 줘요.|지나가는 차를 하나 빌려서 1킬로미터만 몰아 보세요. 부딪히면 사과하기!',done:'훌륭해요! 깜빡이는 마음속에도 켜 주세요.',goals:[g('drive',1000,'차 몰기 (미터)')],miles:140},
 {id:'chase-game',isle:'future-city',from:'station',after:'license',name:'삐뽀삐뽀 술래잡기',ask:'순찰차들이 요즘 심심하대요.|차를 몰다가 경적을 세 번 울리면 술래잡기가 시작됩니다. 1분만 도망쳐 보세요!',done:'순찰차들이 오랜만에 웃었어요. 다음엔 자기들이 숨겠대요.',goals:[g('chase',1,'순찰차 술래잡기에서 이기기')],miles:260},
 {id:'dream-delivery',isle:'future-city',from:'market',name:'꿈 배달 왔습니다',ask:'주문이 밀렸어요! 꿈은 식기 전에 배달해야 달콤하거든요.|차를 몰고 세 집에 배달해 줄래요?',done:'오늘 밤 세 집이 단꿈을 꾸겠어요. 고마워요!',goals:[g('deliver',3,'꿈 배달하기')],miles:240},
 {id:'taxi',isle:'future-city',from:'market',after:'dream-delivery',name:'친구 태우러 가기',ask:'친구들이 구경하다가 다리가 풀렸대요.|차로 두 명만 데려다줄래요? 급정거하면 꿈이 쏟아지니까 살살!',done:'다들 최고의 기사님이라고 하던데요?',goals:[g('taxi',2,'친구 태워다 주기')],miles:260},
 {id:'river-watch',isle:'future-city',from:'garden',name:'하천 물고기 조사',ask:'꽃들이 듣는 물소리에 누가 사는지 궁금해.|하천에서 세 마리만 만나 보고 알려 줘.',done:'그 친구들이었구나. 꽃들에게도 전해 줄게.',goals:[g('fish',3,'미래도시에서 물고기 잡기',undefined,[60,-86])],miles:150},
 {id:'tidy-robots',isle:'future-city',from:'garden',after:'river-watch',name:'청소로봇 진정시키기',ask:'청소로봇이 꽃잎까지 다 빨아들이고 있어!|네 대만 톡톡 두드려서 전원을 꺼 줘.',done:'이제 꽃잎이 바닥에 남았네. 예쁘지?',goals:[g('foe',4,'폭주 청소로봇 멈추기','sweeper',[78,126])],miles:170},
 {id:'harbor-legend',isle:'future-city',from:'seaside',name:'부두의 귀한 손님',ask:'등대 불빛에 가끔 이상한 비늘이 비쳐요.|희귀한 물고기를 한 마리만 낚아서 보여 줄래요?',done:'세상에, 진짜 있었네요! 등대 일지에 적어 둘게요.',goals:[g('rare',1,'희귀한 물고기 낚기',undefined,[-450,-34])],miles:300},
 {id:'big-robot',isle:'future-city',from:'archive',name:'대장 로봇의 휴가',ask:'부엉… 스포츠파크에 화난 대장 로봇이 있단다. 사흘 밤을 새웠다지.|열심히 두드려 전원을 꺼 주렴. 푹 자게 해 줘야 해.',done:'코 고는 소리가 여기까지 들리는구나. 이걸 전해 달라더라.',
  goals:[g('boss',1,'공사장 대장 로봇 재우기','crusher',[-148,290])],miles:420,gift:{kind:'cloth',id:'neonrider',name:'네온 라이더 재킷'}},
 {id:'daily-city',isle:'future-city',from:'archive',after:'big-robot',daily:true,name:'오늘의 도시 기록',ask:'기록은 매일 조금씩 쌓이는 거란다.|오늘은 이걸 기록해 다오.',done:'오늘 자 기록, 잘 받았다. 부엉.',goals:[],miles:130},
 ...moreQuests
]
/** The day's own assignment: the same for everyone, never two alike in a row. */
export const dailyGoals:Partial<Record<IsleId,readonly (readonly Goal[])[]>>={
 dankook:[[g('foe',4,'과제 더미 잡기','papers',[-60,120])],[g('fish',4,'단국섬에서 물고기 잡기',undefined,[215,110])],[g('lap',2,'DKRC와 뛴 바퀴',undefined,[396,46])],[g('eat',1,'학식 먹기',undefined,[-30,98]),g('foe',3,'밤샘 커피컵 잡기','coffee',[66,20])],[g('dash',1,'정문에서 강의실까지 달리기',undefined,[-232,374])],[g('foe',3,'종이 걸린 프린터 고치기','printer',[-40,150])],[g('rare',1,'희귀한 물고기 낚기',undefined,[215,110])]],
 'future-city':[[g('deliver',2,'꿈 배달하기')],[g('foe',4,'삐진 신호등 달래기','signal',[92,-58])],[g('fish',4,'미래도시에서 물고기 잡기',undefined,[60,-86])],[g('drive',2000,'차 몰기 (미터)')],[g('subway',1,'지하철 타기',undefined,[50,-31]),g('foe',3,'배고픈 자판기 잡기','vending',[-170,96])],[g('foe',4,'떠돌이 고깔 돌려보내기','cone',[92,40])],[g('bus',3,'버스 타고 정류장 지나기')]]
}
