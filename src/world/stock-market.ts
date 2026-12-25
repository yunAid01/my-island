import {islandCalendar} from './life-calendar.js'
import {shareKinds,shareLimit,type Shares} from './new-town-save.js'

// 꾸익 거래소. Prices are a pure function of the shared clock, so both players
// see the same board and nothing is sent or stored except the shares they hold.
// Miles only: there is no real money anywhere near it.
type Season='봄'|'여름'|'가을'|'겨울'
export type Listing={id:string,name:string,line:string,base:number,color:string,swing:number,season:Record<Season,number>}
const year=(봄:number,여름:number,가을:number,겨울:number)=>({봄,여름,가을,겨울})
// Made-up companies with silly names. Order is part of the save: add at the end.
export const listings:readonly Listing[]=[
 {id:'kkuik',name:'꾸익전자',line:'접으면 꾸익 소리가 나는 전화기 회사',base:72,color:'#3f7ea3',swing:.7,season:year(.06,-.02,.05,.04)},
 {id:'belly',name:'뱃살전자',line:'문을 열면 "또 먹어?" 하고 묻는 냉장고',base:96,color:'#d9628a',swing:.8,season:year(-.02,.14,.02,-.03)},
 {id:'chubby',name:'sk디룩닉스',line:'먹을수록 용량이 커지는 반도체 회사',base:180,color:'#c96a2c',swing:1.5,season:year(.02,.02,.05,.06)},
 {id:'blanket',name:'네이불',line:'무엇이든 이불 속에서 찾아 주는 검색 회사',base:135,color:'#4c9a62',swing:.9,season:year(-.04,-.1,.05,.15)},
 {id:'cookie',name:'까까오',line:'까까를 보내면 답장이 오는 메신저',base:48,color:'#d3a021',swing:1.1,season:year(.05,.02,.06,.04)},
 {id:'jalopy',name:'헌차자동차',line:'새 차만 파는데 이름이 헌차라 억울한 회사',base:210,color:'#5b8d9c',swing:.9,season:year(.08,.06,.03,-.1)},
 {id:'snooze',name:'쿨쿨팡',line:'기사님이 낮잠에서 깨면 바로 배송',base:62,color:'#7f73b8',swing:1.2,season:year(.03,-.05,.04,.1)},
 {id:'fullup',name:'배부른민족',line:'주문하면 오는 길에 반은 먹어 주는 배달 회사',base:120,color:'#3f8a84',swing:1.3,season:year(-.03,.08,.02,.07)},
 {id:'pork',name:'오겹에너지솔루션',line:'충전할 때마다 삼겹살 굽는 냄새가 나는 배터리',base:165,color:'#c65b4a',swing:1.4,season:year(.04,-.05,.03,.05)},
 {id:'bio',name:'꾸익바이오로직스',line:'졸음 쫓는 하품약을 만들다 다 같이 잠든 연구소',base:240,color:'#4f86b8',swing:1,season:year(.05,-.02,.04,.03)},
 {id:'plane',name:'디룩항공',line:'이륙 전에 기내식부터 다 먹는 항공사',base:88,color:'#5d9fc4',swing:1.2,season:year(.04,.13,.03,-.02)},
 {id:'ship',name:'뚱띠조선',line:'이름값 하느라 배가 볼록 나온 배만 만들어',base:132,color:'#47708f',swing:1.3,season:year(.02,.08,0,-.04)},
 {id:'poop',name:'응가생활건강',line:'휴지부터 비데까지, 시원함을 책임지는 회사',base:58,color:'#a5784a',swing:.8,season:year(.02,.05,.03,.02)},
 {id:'steel',name:'포동코',line:'뱃살보다 말랑한 강철을 개발한 제철소',base:150,color:'#7b8794',swing:.8,season:year(.04,-.02,.04,.01)},
 {id:'flesh',name:'살트리온',line:'찐 살이 어디로 가는지 평생 연구하는 회사',base:118,color:'#5aa27a',swing:1.3,season:year(.08,.06,-.03,-.02)},
 {id:'piggy',name:'꾸익금융지주',line:'금고 대신 커다란 돼지 저금통을 쓰는 곳',base:76,color:'#e0a23c',swing:.6,season:year(.02,.01,.03,.04)},
 {id:'bank',name:'뱃살은행',line:'뱃살처럼 차곡차곡 모아 주는 적금이 인기',base:69,color:'#d9808f',swing:.6,season:year(-.02,-.04,.05,.07)},
 {id:'cheek',name:'뚱띠모레퍼시픽',line:'볼살을 더 빛나게 해 주는 화장품 회사',base:104,color:'#e58fb0',swing:1,season:year(.1,.03,.02,.02)},
 {id:'show',name:'디룩엔터',line:'춤추다 배고프면 공연을 쉬는 아이돌의 소속사',base:140,color:'#9a6fc9',swing:1.6,season:year(.04,.09,.03,.05)},
 {id:'rice',name:'꾸익제일제당',line:'만두를 빚으면서 절반을 시식하는 식품 회사',base:92,color:'#c9553f',swing:.8,season:year(-.01,-.03,.06,.1)},
 {id:'ramen',name:'뚱심',line:'한 봉지에 세 그릇이 나오는 라면 회사',base:84,color:'#d3473b',swing:.8,season:year(-.02,-.06,.04,.13)},
 {id:'curry',name:'오뚱이',line:'넘어져도 배 때문에 다시 일어나는 카레 회사',base:80,color:'#e8b23a',swing:.7,season:year(.01,-.03,.05,.08)},
 {id:'latte',name:'스타뱃살',line:'휘핑크림을 배만큼 올려 주는 커피집',base:98,color:'#3f8060',swing:1,season:year(.03,.07,.03,.09)},
 {id:'movie',name:'넷뚱릭스',line:'다음 화 버튼보다 간식 버튼이 큰 영상 서비스',base:172,color:'#b03a44',swing:1.4,season:year(-.03,.04,.02,.12)},
 {id:'cars',name:'뚱슬라',line:'혼자 달리다 분식집 앞에서 꼭 멈추는 전기차',base:226,color:'#c2434f',swing:1.9,season:year(.06,.04,.02,-.06)},
 {id:'chips',name:'응가비디아',line:'화장실에서 떠오른 생각으로 만든 그래픽 카드',base:260,color:'#7aa63a',swing:1.8,season:year(.04,.02,.05,.07)},
 {id:'bite',name:'뱃플',line:'로고를 한 입씩 베어 먹다가 다 먹어 버린 회사',base:215,color:'#8d9299',swing:1,season:year(.01,-.02,.12,.05)},
 {id:'search',name:'꾸글',line:'뭘 물어봐도 맛집부터 알려 주는 검색 회사',base:190,color:'#4a7fd0',swing:1.1,season:year(.03,.02,.04,.03)},
 {id:'mart',name:'오겹마트',line:'시식 코너만 다섯 겹으로 두른 대형 마트',base:74,color:'#dd8a3a',swing:.7,season:year(.02,.04,.05,.08)},
 {id:'build',name:'응가건설',line:'어떤 건물이든 화장실부터 짓는 건설사',base:110,color:'#94714f',swing:1,season:year(.09,.02,.05,-.08)}
]
type Story={at:number,by:number,text:string,when?:Season,sky?:'meteor'}
const stories:readonly Story[]=[
 {at:0,by:.13,text:'꾸익전자 새 전화기, 접을 때마다 나는 꾸익 소리에 품절'},
 {at:0,by:.09,text:'꾸익전자, 별똥별 사진 잘 찍히는 카메라로 화제',sky:'meteor'},
 {at:0,by:.08,text:'새 학기 맞아 꾸익전자 공책 컴퓨터 불티',when:'봄'},
 {at:0,by:-.1,text:'꾸익전자 전화기, 회의 중에 혼자 꾸익 해서 사과문 발표'},
 {at:0,by:-.08,text:'꾸익전자 직원들, 접은 전화기를 다시 못 펴서 야근'},
 {at:1,by:.14,text:'뱃살전자 에어컨 앞자리 차지하려 섬 주민들 줄 서',when:'여름'},
 {at:1,by:.12,text:'뱃살전자 냉장고, 야식 시간에 모른 척 기능 추가'},
 {at:1,by:.08,text:'김장철에 뱃살전자 김치냉장고 주문 몰려',when:'겨울'},
 {at:1,by:-.11,text:'뱃살전자 체중계, 숫자가 너무 솔직해서 반품 이어져'},
 {at:1,by:-.08,text:'뱃살전자 청소기, 과자 부스러기만 골라 남겨 논란'},
 {at:2,by:.2,text:'sk디룩닉스, 간식 한 봉지에 용량 두 배 늘리기 성공'},
 {at:2,by:.15,text:'꾸익전자, sk디룩닉스 반도체 한 트럭 주문'},
 {at:2,by:.11,text:'sk디룩닉스 구내식당 메뉴 개편, 직원들 사기 최고'},
 {at:2,by:-.17,text:'sk디룩닉스 새 반도체, 너무 통통해서 기계에 안 들어가'},
 {at:2,by:-.12,text:'sk디룩닉스, 오늘부터 다이어트 선언… 시장은 걱정'},
 {at:3,by:.13,text:'첫눈 소식에 네이불 검색량 폭발, 1위는 "이불 밖 위험"',when:'겨울'},
 {at:3,by:.1,text:'네이불, 이불 속에서 낮잠 자는 법 열두 가지 공개'},
 {at:3,by:-.11,text:'더위에 이불 걷어찬 주민들, 네이불 방문 뚝',when:'여름'},
 {at:3,by:-.09,text:'네이불 직원 전원 늦잠, 오전 내내 검색 결과는 "쿨쿨"'},
 {at:4,by:.13,text:'까까오 새 이모티콘 "배 까고 눕기" 하루 만에 1위'},
 {at:4,by:.1,text:'단풍 구경 간 주민들, 까까오로 도토리 사진 자랑',when:'가을'},
 {at:4,by:-.13,text:'까까오, 까까가 배달 중에 부서져 가루만 도착'},
 {at:4,by:-.09,text:'까까오 단체방에서 아무도 안 나가 알림 폭주'},
 {at:5,by:.12,text:'헌차자동차 새 차, 이름만 빼고 다 새것이라며 호평'},
 {at:5,by:.1,text:'꽃길 드라이브 바람에 헌차자동차 시승 예약 마감',when:'봄'},
 {at:5,by:-.11,text:'눈길에 헌차 대신 썰매 찾는 주민 늘어',when:'겨울'},
 {at:5,by:-.09,text:'헌차자동차, 중고차인 줄 알았다는 손님에 또 시무룩'},
 {at:6,by:.14,text:'쿨쿨팡, 침대째로 배송하는 로켓침대 도입'},
 {at:6,by:.12,text:'선물철 맞은 쿨쿨팡, 기사님들 커피 열 잔씩',when:'겨울'},
 {at:6,by:-.14,text:'쿨쿨팡 물류창고에서 다 같이 낮잠, 배송은 내일로'},
 {at:6,by:-.09,text:'쿨쿨팡 상자를 열었더니 기사님이 자고 있어'},
 {at:7,by:.15,text:'배부른민족, 야식 주문 신기록… 섬 전체가 치킨 냄새'},
 {at:7,by:.12,text:'바닷가 배달 시작한 배부른민족, 여름 손님 북적',when:'여름'},
 {at:7,by:-.14,text:'배부른민족 기사님, 오는 길에 반이 아니라 다 먹어'},
 {at:7,by:-.1,text:'집밥 열풍에 배부른민족 주문 한산'},
 {at:8,by:.16,text:'오겹에너지 배터리, 충전 중에 고기 굽는 냄새로 이웃 총출동'},
 {at:8,by:-.13,text:'오겹에너지 배터리 냄새에 밥을 두 공기씩, 집집마다 쌀 동나'},
 {at:8,by:.1,text:'오겹에너지, 다섯 겹으로 쌓은 배터리로 한 달 충전 성공'},
 {at:9,by:.13,text:'꾸익바이오, 하품이 멈추는 약 개발… 발표자는 하품하며 발표'},
 {at:9,by:-.12,text:'꾸익바이오 연구원 전원 낮잠, 신약 발표 내일로 미뤄'},
 {at:10,by:.14,text:'디룩항공, 창가 자리마다 간식 서랍 설치해 예약 마감'},
 {at:10,by:.13,text:'휴가철 디룩항공 전 노선 만석, 기내식은 이미 동나',when:'여름'},
 {at:10,by:-.14,text:'디룩항공 비행기, 기내식을 너무 실어 활주로만 달려'},
 {at:11,by:.15,text:'뚱띠조선, 배가 볼록해 절대 안 뒤집히는 여객선 인기'},
 {at:11,by:-.12,text:'뚱띠조선 새 배, 항구 입구에 배가 끼어 하루 종일 대기'},
 {at:12,by:.13,text:'응가생활건강, 노래 불러 주는 비데로 아침 줄 사라져'},
 {at:12,by:.1,text:'응가생활건강 휴지, 구름보다 폭신하다는 후기 쏟아져'},
 {at:12,by:-.12,text:'응가생활건강 비데 물줄기, 너무 세서 천장 청소까지'},
 {at:13,by:.12,text:'포동코, 꾹 누르면 다시 올라오는 말랑 강철 개발'},
 {at:13,by:-.1,text:'포동코 강판이 너무 말랑해 낮잠 매트로 팔려 나가'},
 {at:14,by:.17,text:'살트리온, 어제 먹은 야식이 어디로 갔는지 밝혀내'},
 {at:14,by:-.14,text:'살트리온 연구 결과 "역시 배로 간다"… 투자자들 시무룩'},
 {at:14,by:.1,text:'새해 다짐 맞아 살트리온 문의 전화 불나',when:'겨울'},
 {at:15,by:.1,text:'꾸익금융 돼지 저금통, 동전 넣을 때 꾸익 소리로 저축 붐'},
 {at:15,by:-.09,text:'꾸익금융 저금통 입구에 손 낀 주민, 세 시간 만에 구조'},
 {at:16,by:.1,text:'뱃살은행 "한 겹 더 적금" 출시 하루 만에 가입 폭주'},
 {at:16,by:-.08,text:'뱃살은행 번호표 기계, 간식 쿠폰만 계속 뽑아'},
 {at:17,by:.13,text:'뚱띠모레퍼시픽 볼살 광채 크림, 밤길도 환하게 밝혀'},
 {at:17,by:.11,text:'꽃놀이 앞두고 뚱띠모레퍼시픽 볼터치 품절',when:'봄'},
 {at:17,by:-.12,text:'뚱띠모레퍼시픽 딸기 크림, 맛있어서 다 먹어 버려 환불 소동'},
 {at:18,by:.19,text:'디룩엔터 새 노래 "한 입만" 섬 차트 1위'},
 {at:18,by:-.17,text:'디룩엔터 공연, 앵콜 대신 떡볶이 먹으러 가 버려'},
 {at:18,by:.12,text:'디룩엔터, 배로 북 치는 신인 그룹 공개'},
 {at:19,by:.12,text:'꾸익제일제당 왕만두, 얼굴만 한 크기로 화제'},
 {at:19,by:-.11,text:'꾸익제일제당 시식 담당, 신제품을 전부 시식해 출시 연기'},
 {at:20,by:.14,text:'첫눈에 뚱심 라면 물 끓는 소리 온 섬에 퍼져',when:'겨울'},
 {at:20,by:.1,text:'뚱심, 국물까지 다 마시면 나타나는 그림 이벤트'},
 {at:20,by:-.11,text:'뚱심 라면, 봉지에 스프만 두 개… "면은 어디에"'},
 {at:21,by:.12,text:'오뚱이 카레, 숟가락이 서 있을 만큼 진해져 인기'},
 {at:21,by:-.09,text:'오뚱이 모델, 넘어졌는데 이번엔 안 일어나 낮잠 확인'},
 {at:22,by:.13,text:'스타뱃살, 휘핑크림이 얼굴 높이까지 오는 라테 출시'},
 {at:22,by:-.11,text:'스타뱃살 의자가 너무 편해 손님이 이틀째 안 일어나'},
 {at:22,by:.1,text:'스타뱃살 얼음 가득 도토리 커피에 여름 줄 길어져',when:'여름'},
 {at:23,by:.15,text:'넷뚱릭스 "먹다 보니 아침" 전편 공개, 주민 단체 지각'},
 {at:23,by:-.14,text:'넷뚱릭스, "아직도 드시는 중인가요?" 질문에 구독자 발끈'},
 {at:24,by:.21,text:'뚱슬라, 분식집 자동 주차 성공에 떡볶이 업계도 환호'},
 {at:24,by:-.2,text:'뚱슬라 자율주행차, 치킨 냄새 따라 옆 섬까지 가 버려'},
 {at:25,by:.2,text:'응가비디아 새 그래픽 카드, 응가 김까지 생생하게 표현'},
 {at:25,by:-.18,text:'응가비디아 대표, 화장실에서 안 나와 발표 두 시간 늦어'},
 {at:25,by:.14,text:'꾸글, 응가비디아 그래픽 카드 화장실 한 칸 가득 주문'},
 {at:26,by:.14,text:'뱃플 새 전화기, 로고 대신 배 그림 넣고 완판',when:'가을'},
 {at:26,by:-.12,text:'뱃플, 배터리보다 주인 배가 먼저 고파진다는 불만'},
 {at:27,by:.13,text:'꾸글 지도, 모든 길을 빵집 지나가게 안내해 호평'},
 {at:27,by:-.11,text:'꾸글에 "다이어트" 검색하니 케이크 가게만 백 곳'},
 {at:28,by:.11,text:'오겹마트 시식 코너 한 바퀴면 저녁 해결, 손님 몰려'},
 {at:28,by:-.1,text:'오겹마트, 시식만 하고 가는 손님에 고기 재고 텅'},
 {at:29,by:.13,text:'응가건설, 방 하나에 화장실 셋인 아파트 분양 마감'},
 {at:29,by:-.12,text:'응가건설 새 건물, 화장실만 짓고 방 만드는 걸 깜빡'},
 {at:29,by:.1,text:'봄 이사철 응가건설 황금 변기 집 구경 줄 이어져',when:'봄'}
]
export const minute=60000
const hour=60*minute,slot=hour
function roll(n:number,salt:number){
 let h=Math.imul(n^Math.imul(salt+1,0x9e3779b1),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>15),0x2c1b3c6d)
 return ((h^(h>>>16))>>>0)/4294967296
}
// Smooth noise in -1..1 that wanders about once every `period`.
function drift(now:number,period:number,salt:number){
 const t=now/period,i=Math.floor(t),f=t-i,u=f*f*(3-2*f)
 return (roll(i,salt)*(1-u)+roll(i+1,salt)*u)*2-1
}
export type News={slot:number,time:number,at:number,by:number,text:string}
const known=new Map<number,News>()
function pick(n:number,barred:number){
 const time=n*slot,cal=islandCalendar(time)
 const fits=stories.map((s,i)=>i).filter(i=>i!==barred&&(!stories[i]!.when||stories[i]!.when===cal?.season)&&(!stories[i]!.sky||cal?.meteor))
 return fits[Math.floor(roll(n,71)*fits.length)]!
}
function news(n:number):News{
 let story=known.get(n)
 if(!story){
  // Never the same headline twice in a row.
  const {at,by,text}=stories[pick(n,pick(n-1,-1))]!
  story={slot:n,time:n*slot+Math.floor(roll(n,29)*55)*minute,at,by,text}
  if(known.size>900)known.clear()
  known.set(n,story)
 }
 return story
}
// Headlines already out, newest first.
export function headlines(now:number,count=6){
 const list:News[]=[]
 for(let n=Math.floor(now/slot);list.length<count;n--){const s=news(n);if(s.time<=now)list.push(s)}
 return list
}
// The price climbs for most of an hour after a headline, then settles back.
function effect(now:number,i:number){
 let sum=0
 for(let n=Math.floor(now/slot);n>Math.floor(now/slot)-32;n--){
  const s=news(n),age=(now-s.time)/hour
  if(s.at===i&&age>0)sum+=s.by*Math.min(1,age/.8)*Math.exp(-Math.max(0,age-.8)/6)
 }
 return sum
}
const order:readonly Season[]=['봄','여름','가을','겨울']
function climate(now:number,season:Record<Season,number>){
 // Season bases blend across the turn of the season instead of jumping at midnight.
 const day=new Date(now+9*hour),at=((day.getUTCMonth()+10)%12+(day.getUTCDate()-1)/31)/3
 const i=Math.floor(at),f=at-i,next=Math.max(0,(f-.8)/.2)
 return season[order[i%4]!]*(1-next)+season[order[(i+1)%4]!]*next
}
export const priceStep=(now:number)=>Math.floor(now/minute)*minute
export function price(i:number,now:number){
 const s=listings[i]!,t=priceStep(now),k=s.swing
 const mood=k*(.13*drift(t,97*hour,i*4+1)+.075*drift(t,11*hour,i*4+2)+.028*drift(t,53*minute,i*4+3)+.008*(roll(t/minute,i*4+4)*2-1))
 return Math.max(1,Math.round(s.base*Math.exp(climate(t,s.season)+mood+effect(t,i))))
}
// The island day opens at five in the morning.
export const opening=(now:number)=>Math.floor((now+4*hour)/(24*hour))*24*hour-4*hour
export function change(i:number,now:number){const open=price(i,opening(now));return (price(i,now)-open)/open}
export function chart(i:number,now:number,span:number,points=96){
 const end=priceStep(now)
 return Array.from({length:points},(_,j)=>{const time=end-span*(1-j/(points-1));return {time,price:price(i,time)}})
}

export const noShares=():Shares=>({held:Array<number>(shareKinds).fill(0),spent:Array<number>(shareKinds).fill(0)})
export const fee=(total:number)=>Math.max(1,Math.ceil(total*.01))
type Purse={miles:number,shares?:Shares}
export function quote(s:Purse,i:number,n:number,now:number){
 const each=price(i,now),total=each*n,cut=fee(total)
 return {each,total,fee:cut,cost:total+cut,back:Math.max(0,total-cut)}
}
export function mostAffordable(s:Purse,i:number,now:number){
 const room=shareLimit-(s.shares?.held[i]??0)
 let n=Math.min(room,Math.floor(s.miles/price(i,now)))
 while(n>0&&quote(s,i,n,now).cost>s.miles)n--
 return Math.max(0,n)
}
export function trade(s:Purse,i:number,n:number,now:number):''|'limit'|'miles'|'shares'|'bad'{
 if(!listings[i]||!Number.isSafeInteger(n)||n===0||!Number.isSafeInteger(now))return 'bad'
 const book=s.shares??noShares()
 while(book.held.length<shareKinds){book.held.push(0);book.spent.push(0)}
 const held=book.held[i]!,q=quote(s,i,Math.abs(n),now)
 if(n>0){
  if(held+n>shareLimit)return 'limit'
  if(s.miles<q.cost)return 'miles'
  s.miles-=q.cost;book.held[i]=held+n;book.spent[i]!+=q.cost
 }else{
  if(held<-n)return 'shares'
  if(!Number.isSafeInteger(s.miles+q.back))return 'bad'
  s.miles+=q.back;book.held[i]=held+n
  book.spent[i]=book.held[i]===0?0:Math.round(book.spent[i]!*book.held[i]!/held)
 }
 s.shares=book
 return ''
}
export function portfolio(s:Purse,now:number){
 const held=s.shares?.held??[],worth=held.reduce((a,n,i)=>a+n*price(i,now),0),spent=(s.shares?.spent??[]).reduce((a,b)=>a+b,0)
 return {worth,spent,gain:worth-spent}
}
