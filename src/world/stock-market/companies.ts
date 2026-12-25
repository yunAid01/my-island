// 꾸익 거래소. Prices are a pure function of the shared clock, so both players
// see the same board and nothing is sent or stored except the shares they hold.
// Miles only: there is no real money anywhere near it.
export type Season='봄'|'여름'|'가을'|'겨울'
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
