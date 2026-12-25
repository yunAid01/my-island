import {cycles} from '../life/resident-outings.ts'
import {initialStage} from './resident-relations.ts'
export type Remark={who:number,text:string,mood?:'laugh'|'shy'|'gloom'|'shine'}
const say=(who:number,text:string,mood?:Remark['mood']):Remark=>mood?{who,text,mood}:{who,text}
const script=(a:number,b:number,lines:readonly string[])=>lines.map((text,i)=>say(i%2===0?a:b,text,i===lines.length-1?'shine':undefined))
export const chatter:Record<string,readonly (readonly Remark[])[]>={
 '0-1':[
  script(0,1,['오늘의 휴식을 선포합니다!','ㅋㅋㅋ 커피부터요?','예. 찻잔도 휴식이 필요합니다.','그럼 우리도 좀 쉬자.']),
  script(1,0,['글 첫 문장 정하는 게 어렵더라.','한 문장만 써도 성공입니다!','그럼 오늘 목표는 한 줄.','완벽하다!'])
 ],
 '0-2':[
  script(2,0,['우리 언제 놀아?','일정 조율 회의를 시작합니다!','근데 회의 말고 그냥 놀자 ㅋㅋㅋ.','찬성!']),
  script(0,2,['사진 찍기 좋은 장소 골라 볼까?','노을 때 가면 되겠다!','좋습니다. 모델님 준비해 주세요.','ㅋㅋㅋ 표정부터 연습할게.'])
 ],
 '1-2':[
  script(2,1,['나 옷 구경하고 싶은데 같이 갈래?','어어 좋아. 천천히 보자.','간식도 먹고!','그럼 커피도 꼭.']),
  script(1,2,['나 오늘은 책 좀 보고 싶어.','그래? 같이 조용히 있어 줄게.','진짜? 재밌는 거 있으면 알려 줄게.','오케이!'])
 ],
 '3-4':[
  script(4,3,['헉!! 이 색깔 너무 귀엽지??','응 그걸로 인형 만들면 좋겠당.','그럼 눈은 무슨 색으로 하지?','같이 골라 보자!']),
  script(3,4,['디저트 구경하러 갈래?','완전 좋지!!','천천히 골라 보쟝.','앗 다 귀여우면 어떡해!'])
 ],
 '0-3':[script(0,3,['노을 볼 때가 제일 좋아.','응 바다 색 너무 예쁘당.','사진으로 남겨 보고 싶어.','그럼 같이 자리 골라 보자!']),script(3,0,['예쁜 그림 엽서 사고 싶당.','노을 그림은 어떻습니까?','완전 좋아! 색도 포근하잖아.','같이 골라 보자.'])],
 '0-4':[script(4,0,['인형 사진은 어떻게 찍으면 예쁠까?','창가 빛을 이용해 보세요!','헐 고마워!!','모델료는 간식으로 받겠습니다.']),script(0,4,['작은 인형한테도 이름 붙여 줘?','당연하지!!!','이름 공모전을 개최하겠습니다.','헐 나도 심사위원 할래!'])],
 '1-3':[script(3,1,['조용한 카페 고르는 거 좋아해?','응, 커피 한 잔 마시면 좋지.','그럼 다음에 같이 갈래?','좋아. 자리 있으면 앉자.']),script(1,3,['책 읽기 좋은 의자는 뭐가 좋을까?','등 쪽에 쿠션 있는 거!','오 그럼 오래 앉아도 편하겠다.','응 같이 구경하자.'])],
 '1-4':[script(1,4,['뜨개질 어려워?','처음엔 천천히 하면 돼!','나 한 코만 배워 볼래.','헉 좋아!! 같이 해 보자.']),script(4,1,['작은 인형한테 가방 달아 주면 어때?','귀엽겠다. 책도 들어가면 좋고.','헐 책까지!!','상상만 해도 좋네 ㅋㅋㅋ.'])],
 '2-3':[script(2,3,['분홍이랑 크림 중에 뭐가 좋아?','둘 다 같이 두면 귀여워!','아 역시 둘 다 사는 건가 ㅋㅋㅋ.','그게 제일 어려운 선택이지!']),script(3,2,['방 꾸밀 때 색 고르는 거 재밌엉.','나도! 가구 보러 같이 갈래?','타이밍 맞으면 가쟝.','날짜 정하자~'])],
 '2-4':[script(4,2,['인형 구경할 사람!!','나나! 어디서 볼까?','가게에 뭐 있나 같이 보자!','좋아, 출발~']),script(2,4,['뜨개실 색 조합 좀 골라 줄래?','헐 너무 좋아!!','잠만 색 후보 적어 두자.','다 귀여우면 어떡해?!'])],
 '0-1-2':[
  [say(2,'우리 언제 놀까?'),say(1,'어어, 조용한 카페는 어때?'),say(0,'모임 장소 후보로 접수합니다!'),say(2,'ㅋㅋㅋ 그럼 내가 날짜 볼게.')],
  [say(0,'여러분 오늘의 휴식을 선포합니다.'),say(1,'도비는 자유야~~'),say(2,'잠만 나도 껴 줘!'),say(0,'전원 승인입니다.','laugh')]
 ]
}
// Until the two cliques have actually met on three different days, avoid
// talking as if they had already been friends for years.
const formal:Record<string,readonly (readonly Remark[])[]>={
 '0-3':[script(0,3,['바다 보러 오셨어요?','네, 여기 풍경이 좋더라구요.','저도 노을 보는 걸 좋아해요.','다음에 또 봬요!']),script(3,0,['사진 찍는 거 좋아하시나 봐요.','네, 노을이 특히 좋아요.','저도 따뜻한 색이 좋더라구요.','반갑습니다!'])],
 '0-4':[script(4,0,['사진 찍는 거 좋아하세요?','네, 풍경 찍는 걸 좋아해요.','저 인형 사진도 찍고 싶어요.','창가에서 찍어 보셔도 좋아요.']),script(0,4,['인형 만드는 게 취미세요?','네, 귀여운 거 좋아해요!','좋은 취미네요.','감사해요!'])],
 '1-3':[script(3,1,['카페 조용한 곳 좋아하세요?','네, 커피도 좋아해요.','저도 디저트 구경 좋아하거든요.','다음에 거기서 뵐 수도 있겠네요.']),script(1,3,['여기 산책하기 편하네요.','네, 바람이 좋아요.','책 읽을 자리도 있으면 좋겠어요.','저도 그런 자리 좋아해요.'])],
 '1-4':[script(1,4,['저기… 뜨개질 좋아하세요?','네! 실 색깔 고르는 게 좋아요.','저도 한번 배워 보고 싶어요.','처음엔 천천히 하면 돼요!']),script(4,1,['책 읽는 거 좋아하세요?','네, 조용한 데서 읽으면 좋아요.','저도 뜨개질할 때 조용한 데 좋아요.','취향이 조금 비슷하네요.'])],
 '2-3':[script(2,3,['귀여운 소품 좋아하세요?','네, 집 꾸미는 것도 좋아해요.','저도 가게 구경 좋아해요.','다음에 또 뵈어요!']),script(3,2,['어떤 색 좋아하세요?','연한 분홍색도 좋아해요.','저랑 좀 비슷하네요!','그러게요. 반가워요.'])],
 '2-4':[script(4,2,['인형 좋아하세요?','네! 구경하는 것도 좋아해요.','저는 만드는 게 재밌어요.','오, 멋있네요!']),script(2,4,['가게 구경 좋아하세요?','네 귀여운 거 보면 행복해요.','저도요, 색 고르기가 어렵더라구요.','맞아요! 다 예뻐서요.'])]
}
const caught=['어, 여기 계셨네요!','같이 구경하실래요?','안녕하세요, 반가워요!'] as const
export function overheard(members:readonly number[],cycle:number,stage?:number,offset=0):readonly Remark[]{
 const key=[...members].sort((a,b)=>a-b).join('-')
 const relation=stage??(members.length===2?initialStage(members[0]!,members[1]!):3)
 const pool=relation<3?formal[key]??chatter[key]:chatter[key]
 if(!pool)return []
 const round=Math.floor(cycle/cycles)+members[0]!+offset,lines=pool[((round%pool.length)+pool.length)%pool.length]!
 const last=lines.at(-1)!.who,other=members.find(i=>i!==last)!
 return [...lines,say(other,caught[((round%3)+3)%3]!)]
}
