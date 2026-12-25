import {residents} from '../roster/neighbors.ts'

export type ActivityKind='host'|'shelf'|'hobby'|'tea'
type Conversation=[topic:string,reply:string]
type Hobby=[choice:string,invitation:string,action:string,result:string]
type Story={
 chat:[Conversation,Conversation,Conversation],memory:[string,string,string],
 hobby:string,invite:string,options:Hobby[],teas:[Conversation,Conversation]
}
const stories:Record<string,Story>={
 kang:{
  chat:[
   ['이번 주말엔 뭐 해?','돌아오는 길엔 네가 좋아하는 빵도 사 올게.'],
   ['나 오늘 좀 지쳤어','여기 앉아. 아무 말 안 하고 같이 노래만 들어도 돼.'],
   ['창밖에 누구야?','비둘기랑 대화 중이었어. 쟤가 먼저 인사했다니까?']
  ],
  memory:['해 질 무렵, 해안 도로','사진 아래에 삐뚤빼뚤한 글씨로 ‘첫 단독 운전’이라고 적혀 있다.','삼각대를 펴는 사이에 해가 쏙 졌어. 근데 봐, 차창에 노을이 조금 남았지? 내가 제일 좋아하는 사진이야.'],
  hobby:'주말 드라이브',invite:'지도에 핀 하나 꽂아 줄래? 이번 주말엔 거기로 사진 찍으러 가자!',
  options:[
   ['노을 해변','해가 바다에 반쯤 잠길 때, 저기 빨간 등대 보이지?','등대에 초점 맞추기','찰칵! 등대 불이 켜진 순간이야. 이건 우리 둘만 보는 엽서로 만들자.'],
   ['초록 숲길','나뭇잎 사이로 햇살이 차 위에 쏟아지네.','차창에 비친 숲 찍기','헐, 차창에 우리 웃는 얼굴까지 나왔어! 이 사진은 인화해서 차에 둘래.']
  ],
  teas:[['청귤차','창문 열고 달릴 때 나는 향이야. 다음엔 보온병 두 개 챙겨 가자.'],['민트차','한 모금 마시니까 머리까지 시원해. 오늘도 고생 많았다!!']]
 },
 'park-pup':{
  chat:[
   ['요즘 어때?','그래도 봐 봐. 할 일 여섯 개 중에 다섯 개 지웠다?'],
   ['오늘은 퇴근했어?','내일 제출할 게 하나 더 있잖아… 일단 간식부터 먹자.'],
   ['잠깐 놀러 왔어','책 좀 치울게. 옆에 앉아! 딱 5분만 수다 떨자~~']
  ],
  memory:['새벽 두 시의 책상','책상 한쪽에 작은 종이별이 가득 담긴 유리병이 있다.','한 장 끝낼 때마다 별을 하나씩 접었거든. 시험 끝나고 세 보니 딱 백 개더라! 나 꽤 잘했지?'],
  hobby:'책갈피에 남긴 쪽지',invite:'내일의 나한테 쪽지 하나만 써 주라. 졸릴 때 꺼내 읽게 ㅎㅎ',
  options:[
   ['“넌 이미 멋져!”','이 말은 제일 어려운 단원에 숨겨 줘.','교재에 쏙 끼우기','아 벌써 읽어버림 ㅋㅋ 내일 또 볼 거야. 힘난다 진짜.'],
   ['“오늘은 쉬어도 돼”','저기 다이어리 맨 앞에 붙여 줄래?','하트 그려 붙이기','좋아, 맨 위에 ‘친구랑 쉬기’ 추가했음. 지금 바로 실천하자~~']
  ],
  teas:[['꿀유자차','와 달다… 방금까지 달달 외우던 거 다 까먹을 뻔 ㅋㅋ'],['보리차','따뜻하다. 오늘 목표 하나 더 달성했어. 친구랑 차 마시기!']]
 },
 min:{
  chat:[
   ['화장대 혼자 써?','옆자리 비워 둔 거 안 보여? 너 오면 같이 쓰려고~~'],
   ['오늘 뭐 하고 싶어?','드레스 코드는 제일 좋아하는 옷! 잠옷도 인정!'],
   ['이제 슬슬 갈까?','일단 다음 약속 잡고 가. 여왕님의 명령이야 ㅎㅎ']
  ],
  memory:['우리끼리 대관식','왕관 안쪽에 숨은 작은 글씨가 사진 끝에 살짝 보인다.','그날 종이 왕관에 다들 자기 이름을 썼잖아. 그래서 우리 다섯 명이 돌아가면서 여왕님 했지!'],
  hobby:'여왕님의 화장대',invite:'오늘은 네가 내 스타일리스트야! 어떤 티아라가 어울릴까?',
  options:[
   ['루비 하트','좋아! 거울 앞에서 딱 한 번만 돌고 올게.','빨간 리본 묶기','역시 나한테 찰떡이지? 자, 너도 하나! 오늘은 여왕님이 두 명이야.'],
   ['달빛 진주','어머, 빛 받으면 무지개색으로 반짝이네?','진주 핀 꽂아 주기','이대로 집에 있기엔 너무 예쁘잖아. 우리 사진 찍으러 나가자~~']
  ],
  teas:[['장미차','향기까지 완벽해! 왕실 티 파티에 매일 초대할게.'],['딸기차','딸기가 하트 모양이야! 네 잔이랑 내 잔이랑 나란히 찍자 ><']]
 },
 hyoseon:{
  chat:[
   ['수영 가방 챙겼어?','수경은… 어? 내 이마에 있었넹!'],
   ['방금 무슨 소리지?','같이 토스트 먹을래? 반은 너 줄겡!'],
   ['오늘도 귀엽네','근데 너도 쫌 귀엽당. 우리 닮았나 봥!']
  ],
  memory:['처음 혼자 뜬 날','물결이 흔들린 사진 한가운데 분홍 튜브 하나가 동동 떠 있다.','저날 처음으로 튜브 없이 물에 떴어! 사진 찍겠다고 팔을 흔들다가 바로 꼬르륵했지만 ㅎㅎ'],
  hobby:'작은 바다의 밥시간',invite:'우리 집 물고기들 배고픈가 봐. 어느 쪽에 밥을 조금 뿌려 줄까?',
  options:[
   ['산호 옆','줄무늬 꼬리가 빼꼼 보이지? 천천히 한 꼬집만!','먹이 솔솔 뿌리기','쪼르르 다 나왔당! 저기 맨 끝에 있는 애가 제일 작아서 내가 꼭 챙겨 줘.'],
   ['조개 위','저 파란 애는 밥 먹을 때도 배영을 한다니까?','한 알씩 톡톡 주기','봤지 봤지? 한 바퀴 돌면서 먹었엉. 나도 수영장 가서 해 봐야징~~']
  ],
  teas:[['레몬차','새콤해서 눈이 번쩍! 수영장 한 바퀴 더 돌 수 있을 것 같앙.'],['캐모마일차','꽃잎이 동동 떠다녀. 얘도 오늘 배영 배웠나 봥.']]
 },
 hyerin:{
  chat:[
   ['그 인형 누구 거야?','시루 닮아서 내가 샀는데 시루가 자기 거라고 물고 갔엉.'],
   ['무릎에 풀 묻었어!','시루 보여 주려고 했는데 쟤는 못 봤대… 한 번 더 할까?'],
   ['현관에 누가 있네?','앗, 너도 같이 갈래? 꼬리가 벌써 헬리콥터야!']
  ],
  memory:['시루의 첫 발도장','작은 앞발 자국 두 개가 꽃잎처럼 나란히 찍혀 있다.','시루랑 모래밭에 하트를 그렸거든? 돌아보니까 그 안에 발도장이 가득한 거야. 헐 ~~ 너무 귀엽다.'],
  hobby:'시루의 놀이 시간',invite:'시루가 장난감 두 개를 다 가져왔엉. 우리 뭐 하고 놀까?',
  options:[
   ['공 굴리기','시루가 엎드려서 공만 보고 있어. 준비됐지?','살살 굴려 주기','공은 멈췄는데 시루는 데굴데굴 굴러갔엉 ㅋㅋ 나랑 똑같아!'],
   ['인형 숨기기','시루 눈 감았지? 저 방석 뒤에 쏙 숨기자.','“시루야, 찾아봐!”','헐 한 번에 찾았어! 인형 물고 네 무릎에 턱 올린 거 봐. 너 맘에 들었나 봥!']
  ],
  teas:[['복숭아차','향 맡고 시루도 쪼르르 왔어. 시루야 넌 이쪽 물그릇이양!'],['사과차','내 잔엔 사과 두 조각이야! 한 조각은 네 잔에 퐁당~~']]
 }
}

type TeaTable={
 brew:string,pairing:string,plain:string,paired:string,
 story:string,replies:[Conversation,Conversation]
}
const table:Record<string,TeaTable>={
 청귤차:{
  brew:'제주도 한 바퀴 돌고 온 날 담근 청이야. 얇게 썬 거 보이지?',
  pairing:'꿀 한 숟갈',plain:'껍질까지 꼭꼭 눌러 봐. 차 안에 햇빛이 다 들었지?',paired:'꿀이 바닥에 가라앉네. 우리 숟가락으로 소용돌이 만들자.',
  story:'혼자 드라이브 가면 꼭 네가 좋아하는 노래가 나와. 그때마다 조수석 쪽으로 볼륨을 올린다?',
  replies:[['나도 태워 줘','그럼 내일 해 질 때 데리러 갈게. 첫 곡은 네가 골라.'],['어떤 노래야?','아, 그거 있잖아. 우리 둘 다 가사 몰라서 후렴만 크게 부르는 거!']]
 },
 민트차:{
  brew:'창가 화분에서 딱 여섯 잎 땄어. 세 잎씩 나눠 줄게.',
  pairing:'레몬 띄우기',plain:'잎을 손바닥으로 톡 쳐 봐. 자, 이제 손에도 민트 향 나지?',paired:'레몬이 둥둥 떠서 노란 달 두 개가 됐네.',
  story:'요즘 퇴근길에 만나는 비둘기가 있어. 구구… 구. 이게 걔 인사야.',
  replies:[['구구… 구!','헐, 똑같아. 혹시 너 퇴근하고 비둘기 해?'],['이름은 지었어?','아직! 매일 같은 정류장에서 만나니까 정류미 어때?']]
 },
 꿀유자차:{
  brew:'ㅎㅇㅎㅇ~ 시험 기간 유일한 사치, 유자청 듬뿍! 너도 진하게 갈까?',
  pairing:'유자청 더 넣기',plain:'유자 한 조각이 책갈피처럼 걸렸네. 이건 내가 먹어야지 ㅋㅋ',paired:'한 숟갈 더 넣었더니 거의 잼인데? 빵도 꺼낼까? ㅋㅋ',
  story:'하 이번주도 개바빠. 근데 오늘은 다이어리에 네 이름 크게 써 놨음. 무슨 뜻일까?',
  replies:[['나랑 노는 날!','딩동댕! 큰 글씨일수록 중요한 일정임. 오늘 회의는 여기까지~~'],['같이 공부하기?','땡! 우리 오늘만큼은 책 펴는 사람 설거지하기로 해 ㅋㅋ']]
 },
 보리차:{
  brew:'어릴 때 엄마가 끓여 주던 맛을 찾았어. 볶은 보리를 살짝 더 넣는 거였더라.',
  pairing:'누룽지 곁들이기',plain:'후후 불어서 마셔. 내가 방금 급하게 마시다 혀 데임…',paired:'누룽지 반쪽 줄게. 바삭할 때 한입, 푹 불었을 때 한입!',
  story:'어제는 책상에서 잠들어 버렸어. 일어나 보니까 볼에 노트 줄이 쭉쭉 찍혀 있더라?',
  replies:[['거기에 별 그릴래','그럼 채점도 해 줘. 나 오늘 진짜 열심히 살았거든 ㅎㅎ'],['오늘은 일찍 자자','응. 오늘은 진짜로. 네가 내 책 좀 덮어 줘라. 도비는 자유야~~']]
 },
 장미차:{
  brew:'우리 집에 온 걸 환영합니다~ 오늘은 여왕님이 직접 차를 타 드려요!',
  pairing:'꽃잎 더 얹기',plain:'어머, 꽃봉오리가 펴진다! 내 잔보다 네 잔이 먼저 폈어.',paired:'꽃잎 한 장 더! 으흠, 이제야 왕실 정원 같군요.',
  story:'있잖아, 오늘 왕관을 두 개 만들었어. 하나는 내 거고 다른 하나는… 맞혀 봐!',
  replies:[['당연히 내 거지!','자신감 합격! 이리 와. 네 머리에 직접 씌워 줄게.'],['머리 위 강아지?','흥! 걔는 이미 내 머리 꼭대기에 앉았잖아. 이건 네 거야~~']]
 },
 딸기차:{
  brew:'딸기를 반으로 갈랐더니 하트가 됐어! 제일 예쁜 두 개만 골라 봐.',
  pairing:'우유 살짝 붓기',plain:'빨간 물이 사르르 번지는 거 봐. 딱 내 볼 색깔이지?',paired:'짜잔! 분홍 구름 한 잔 나왔습니다. 내 잔이랑 짠 할까?',
  story:'우리 또 언제볼까?! >< 벌써 다음에 입을 옷까지 골라 뒀단 말이야.',
  replies:[['내일 또 놀자','약속했다! 내일은 내가 딸기 케이크까지 준비할게~~'],['오늘 더 놀면 되지','천재 아니야? 잠깐만, 그 옷 지금 바로 입고 올게!']]
 },
 레몬차:{
  brew:'수영 끝나고 마시면 진짜 맛있어. 레몬 씨는 내가 미리 다 건졌당!',
  pairing:'설탕 한 꼬집',plain:'네 잔에 뜬 레몬이 내 것보다 커! 튜브 같당. 퐁당~',paired:'설탕이 모래처럼 반짝인다. 잠깐, 저어 버리기 전에 봐 봐!',
  story:'쉿, 바다 소리 안 들려? 꼬르르륵… 사실 내 배에서 나는 소리양. 아 배고파..',
  replies:[['토스트 구워 줄게','그럼 난 잼 발라 줄겡! 네 건 끝까지 꼼꼼하게 발라야징.'],['나도 꼬르륵!','어머, 우리 둘이 합치면 파도 소리잖앙! 바다 보면서 밥 먹을까?']]
 },
 캐모마일차:{
  brew:'작은 꽃을 물에 띄우면 수영장처럼 보여. 이 꽃이 제일 빠른 선수야!',
  pairing:'사과 한 조각',plain:'저기 꽃 하나가 빙글빙글 돌아. 나도 배영하면 꼭 저렇게 돼.',paired:'사과 섬에 꽃들이 다 모였넹. 이제 선수들도 쉬는 시간이야.',
  story:'처음 물에 뜬 날엔 너무 신나서 수영장 천장에 별이 보였어. 근데 진짜 별이었을까?',
  replies:[['물에 비친 조명?','그런가 봥. 다음엔 너도 같이 누워서 세 보자. 내 손 잡고!'],['공주님 왕관이겠지','나도 귀여운 거 알아~~ 네 것도 하나 챙겨 갈겡!']]
 },
 복숭아차:{
  brew:'헐 ~~ 복숭아에서 솜털 냄새 나! 시루 귀 뒤쪽이랑 똑같앙.',
  pairing:'복숭아 더 넣기',plain:'조각이 하나씩 동동 떠. 우리 숟가락으로 잡기 놀이 할래?',paired:'복숭아가 너무 많아서 차가 안 보인당! 이건 과일 샐러드인가 봐.',
  story:'나 오늘 데굴데굴 굴렀엉. 시루가 공 물어 오랬더니 나만 쳐다보길래 시범 보여 줬지!',
  replies:[['시루는 따라 했어?','아니… 내 옆에 털썩 누워서 잠들었엉. 그래서 나도 같이 잤지!'],['등에 풀 붙었어','헐 떼 줘! 초록색이라 시루가 나를 산책길로 착각하겠엉.']]
 },
 사과차:{
  brew:'오늘 사과 껍질을 한 번도 안 끊고 깎았어! 이거 봐, 길쭉한 리본 같지?',
  pairing:'계피 한 조각',plain:'컵을 살짝 기울여 봐. 사과 조각이 서로 뽀뽀한당!',paired:'계피 향이 솔솔~ 우리 집이 갑자기 빵집이 됐엉.',
  story:'시루가 산책길에서 맨날 같은 나무에 멈춰. 거기 뭐가 있는지 알아?',
  replies:[['친구가 남긴 냄새?','맞아! 엄청 오래 킁킁대. 오늘은 장문 편지가 왔나 봥.'],['숨겨 둔 보물!','우와 비밀 지도 그려야겠엉. 너도 같이 가자, 시루 탐험대 출발!']]
 }
}

// Each visit owns its current branch. Nothing enters the profile or the clock.
export function createActivity(id:string,kind:ActivityKind){
 const resident=residents.find(group=>group[0]?.id===id)?.[0],story=stories[id]
 if(!resident||!story)throw new RangeError('Unknown cottage')
 const name=resident.name
 let step=0,selected=0,pairing=0,reply=0
 function page(){
  function scene(title:string,words:string,...choices:string[]){
   return {name,title,words,choices,step,selected,pairing,reply}
  }
  if(kind==='shelf'){
   const [title,front,back]=story!.memory
   return step?scene(title,back):scene(title,front,'사진 뒤집어 보기')
  }
  if(kind==='host'){
   const {chat}=story!,title=name+'네 수다 시간'
   return step?scene(title,resident!.lines[selected]+' '+chat[selected]![1]):
    scene(title,'무슨 얘기부터 할까?',...chat.map(([prompt])=>prompt))
  }
  if(kind==='hobby'){
   const {hobby,invite,options}=story!
   const [,prompt,action,result]=options[selected]!
   if(!step)return scene(hobby,invite,...options.map(([label])=>label))
   return step===1?scene(hobby,prompt,action):scene(hobby,result)
  }
  const teas=story!.teas,[title,taste]=teas[selected]!,tea=table[title]!
  if(!step)return scene('둘이서 차 한 잔',title+'도 있고, '+teas[1][0]+'도 있어. 오늘은 뭐 마실래?',...teas.map(([label])=>label))
  if(step===1)return scene(title,tea.brew,'그대로 우리기',tea.pairing)
  if(step===2)return scene(title,pairing?tea.paired:tea.plain,'나눠 마시기')
  if(step===3)return scene(title,taste)
  if(step===4)return scene(title,tea.story,...tea.replies.map(([label])=>label))
  return scene(title,tea.replies[reply]![1])
 }
 function choose(index:number){
  if(!Number.isInteger(index)||!page().choices[index])return false
  if(!step)selected=index
  if(kind==='tea'&&step===1)pairing=index
  if(kind==='tea'&&step===4)reply=index
  step++
  return true
 }
 function talk(){
  if(kind!=='tea'||step!==3)return false
  step=4
  return true
 }
 return {page,choose,talk,restart:()=>{step=0;selected=0;pairing=0;reply=0}}
}
