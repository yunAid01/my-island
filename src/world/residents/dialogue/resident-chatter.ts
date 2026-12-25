import {cycles} from '../life/resident-outings.ts'
// What neighbours say to each other when they think nobody is listening.
// 0 경민 · 1 수빈 · 2 서영 · 3 효선 · 4 혜린. Two short lines at most each time.
export type Remark={who:number,text:string,mood?:'laugh'|'shy'|'gloom'|'shine'}
const say=(who:number,text:string,mood?:Remark['mood']):Remark=>mood?{who,text,mood}:{who,text}
export const chatter:Record<string,readonly (readonly Remark[])[]>={
 '0-1':[
  [say(0,'어제 낮잠 자다가 사과에 맞았어.'),say(1,'어디를? 많이 아팠어?'),say(0,'이마. 근데 맛있더라.','shine'),say(1,'그걸 또 먹었구나…'),say(0,'날 맞힌 사과인데 그냥 보낼 수 없지.'),say(1,'다음엔 나도 불러. 나는 귤나무로 할래.','laugh')],
  [say(1,'나 이번 주에 진짜 일찍 자려고 했거든.'),say(0,'그래서 몇 시에 잤는데?'),say(1,'일찍… 새벽 두 시?','shy'),say(0,'새벽도 이르긴 하지.'),say(1,'그치? 역시 네가 말이 통해.','laugh')],
  [say(0,'파도 소리 녹음한 거 들어 볼래?'),say(1,'좋아! …이거 네 콧노래 아니야?'),say(0,'파도가 먼저 불렀어. 나는 따라 부른 거고.','shy'),say(1,'파도가 음치였구나.','laugh'),say(0,'그건 좀 상처다.','gloom')]
 ],
 '0-2':[
  [say(2,'나 오늘 왕관 안 썼는데 알아챘어?'),say(0,'아까부터 뭔가 허전하다 했어.'),say(2,'사실 빨래 바구니에 넣어 버렸어.','shy'),say(0,'왕관이 그 어느 때보다 깨끗하겠네.','laugh')],
  [say(0,'사진 한 장만 찍어 줄래?'),say(2,'여왕님 촬영은 간식이 필요해.'),say(0,'쿠키 두 개.'),say(2,'세 개면 눈 감은 건 지워 줄게.','laugh')],
  [say(2,'우리 언제 또 다 같이 놀아?'),say(0,'지금 놀고 있잖아.'),say(2,'이건 다음에 놀 거 정하는 모임이지!','shine')]
 ],
 '0-4':[
  [say(4,'시루가 네 신발 냄새를 좋아행.'),say(0,'칭찬이야, 걱정이야?'),say(4,'둘 다양.','laugh'),say(0,'그래서 아까 한 짝이 없었구나.','gloom'),say(4,'화분 뒤에 있을걸? 항상 거기 둬.')],
  [say(0,'별똥별 봤을 때 뭐 빌었어?'),say(4,'산책 한 번 더!'),say(0,'시루 소원 말고 네 소원.'),say(4,'그게 내 소원인뎅?','shine'),say(0,'둘이 진짜 닮았다.','laugh')],
  [say(4,'구름이 고구마처럼 생겼엉.'),say(0,'나는 비둘기 같은데. 구구.'),say(4,'배고프면 고구마고 심심하면 비둘기양.'),say(0,'그럼 넌 지금 배고픈 거네.','laugh')]
 ],
 '1-2':[
  [say(2,'너 요즘 왜 이렇게 바빠?'),say(1,'나도 나한테 물어보고 싶어.','gloom'),say(2,'여왕님이 명한다. 오늘은 쉬어!','shine'),say(1,'명을 받들겠습니다… 하암.'),say(2,'벌써 자는 거야?','laugh')],
  [say(1,'주머니에 단추가 왜 이렇게 많아?'),say(2,'섬에서 주웠어. 주인 찾는 중이야.'),say(1,'이거 내 단추인데.'),say(2,'그럼 지금까지 잘 맡아 준 거네!','shine'),say(1,'고맙긴 한데 좀 억울하다.','laugh')],
  [say(2,'산책길에 간식 지도 붙여 놨어.'),say(1,'화살표가 전부 너희 집이던데?'),say(2,'제일 맛있는 집이니까.','shy'),say(1,'인정. 길은 정확하네.','laugh')]
 ],
 '2-3':[
  [say(3,'나 오늘 수영 가기 전에 준비했당.'),say(2,'튜브? 물안경?'),say(3,'주먹밥 두 개.','shine'),say(2,'그건 소풍 준비잖아.'),say(3,'바다가 옆에 있으면 수영이양.','laugh')],
  [say(2,'이 분홍 조개 어디서 났어?'),say(3,'파란 조개 옆에 있었당. 둘이 친해 보여서 같이 데려왔엉.'),say(2,'우리 같네.'),say(3,'그럼 내가 분홍이당.','shy'),say(2,'여왕님은 당연히 분홍인데?','laugh')],
  [say(3,'선글라스 봤엉? 한참 찾았는데…','gloom'),say(2,'네 머리 위.'),say(3,'앗, 어쩐지 머리가 시원하더랑.','shy'),say(2,'왕관처럼 잘 어울리긴 해.')]
 ],
 '3-4':[
  [say(4,'언덕에서 굴러 봤어? 진짜 재밌엉!'),say(3,'나는 구르기 전에 배고파졌당.'),say(4,'구르면 더 배고파져.'),say(3,'그럼 밥 먹고 구르고 또 먹장.','shine'),say(4,'우리 계획 완벽하당!','laugh')],
  [say(3,'시루는 무슨 꿈 꿀까?'),say(4,'달리는 꿈. 발이 막 움직였엉.'),say(3,'나도 자면서 먹는 꿈 꾼당.'),say(4,'혹시 입도 움직여?'),say(3,'…응.','shy')],
  [say(4,'조약돌 가족 보러 갈래?'),say(3,'아빠 돌, 엄마 돌, 아기 돌?'),say(4,'오늘은 삼촌 돌도 왔더랑.','laugh'),say(3,'명절이었나 봐!','shine')]
 ],
 '0-3':[
  [say(3,'오늘 하늘 색 봤엉? 소다 맛이양.'),say(0,'마실 수 있으면 한 잔 했을 텐데.'),say(3,'그럼 내가 빨대 가져올겡!','laugh')]
 ],
 '1-3':[
  [say(3,'하품은 왜 옮을까?'),say(1,'혼자 졸리면 외로우니까… 하암.'),say(3,'하암… 그럼 우리 친하당!','shine')]
 ],
 '1-4':[
  [say(4,'시루가 네 강아지 보고 싶대!'),say(1,'우리 애도 아까부터 문 앞에 앉아 있어.'),say(4,'그럼 오늘은 넷이 산책이당!','laugh')]
 ],
 '0-1-2':[
  [say(2,'티 파티 규칙! 마지막 쿠키는 여왕님 거야.'),say(0,'방금 정한 거지?'),say(1,'난 이미 먹었는데.','shy'),say(2,'…규칙 하나 더. 비밀은 먼저 말하기!'),say(0,'나도 하나 먹었어.','laugh')],
  [say(1,'차 마시니까 졸리다.'),say(0,'차 안 마셔도 졸렸잖아.'),say(1,'맞아. 그래서 더 졸려.'),say(2,'잠들면 얼굴에 별 그린다?','laugh'),say(1,'예쁘게 부탁해…')],
  [say(0,'셋이 같이 앉으니까 사진 같다.'),say(2,'그럼 치즈!'),say(1,'앗, 나 하품했어.','gloom'),say(0,'그게 제일 잘 나왔을걸.','laugh')]
 ]
}
// Someone notices the friend behind the flowers when the talk is over.
const caught=['어? 언제부터 듣고 있었어!','들었으면 너도 한마디 해야지!','같이 얘기하자. 여기 자리 있어!'] as const
export function overheard(members:readonly number[],cycle:number):readonly Remark[]{
 const key=[...members].sort((a,b)=>a-b).join('-'),pool=chatter[key]
 if(!pool)return []
 const round=Math.floor(cycle/cycles)+members[0]!,lines=pool[((round%pool.length)+pool.length)%pool.length]!
 const last=lines.at(-1)!.who,other=members.find(i=>i!==last)!
 return [...lines,say(other,caught[((round%3)+3)%3]!)]
}
