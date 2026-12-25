// Twenty-two original puppy cards; they are prompts for play and reflection, not predictions.
export type TarotCard={id:number,name:string,symbol:string,color:string,reflection:string,expression:'smile'|'wink'|'calm'|'wonder'}
const entries=[
 ['바보','🎒','#83bbaf','배낭 메고 뛰어가는 강아지 카드야. 처음 가 보는 길이 있으면 오늘은 한 블록만 가 보자, 멍!'],
 ['마법사','🪄','#d4a16b','주머니에 뭐 들었어? 낚싯대든 삽이든, 지금 손에 있는 걸로 시작하면 돼.'],
 ['여사제','📖','#9694c7','쉿, 책 읽는 카드야. 시끄러운 소리 끄고 내가 진짜 먹고 싶은 간식이 뭔지부터 생각해 봐.'],
 ['여황제','🌷','#d19aab','꽃밭에 누운 카드! 남한테 잘해 준 만큼 너한테도 따뜻한 코코아 한 잔 타 줘.'],
 ['황제','👑','#cd886b','왕관 쓴 카드는 규칙을 좋아해. 자기 전에 가방 정리하기, 그런 작은 거 하나면 충분해.'],
 ['교황','🔑','#c8ae7d','열쇠 카드야. 막히는 게 있으면 주민 중에 제일 오래 산 친구한테 물어보는 거지.'],
 ['연인','💗','#e29da8','하트 두 개가 꼭 붙어 있네. 요즘 제일 자주 떠오르는 친구 얼굴이 누구야?'],
 ['전차','🏁','#7baec2','경주 깃발이다! 하고 싶은 게 열 개라도 오늘은 하나만 골라서 끝까지 달리자.'],
 ['힘','🦴','#e0b16f','뼈다귀를 살살 쥔 카드야. 세게 말하는 것보다 천천히 말했을 때 잘 풀린 적 있지?'],
 ['은둔자','🏮','#a8a7b8','등불 들고 혼자 걷는 카드. 오늘은 오두막 문 닫고 쉬어도 아무도 뭐라 안 해.'],
 ['운명의 수레바퀴','☸','#dab679','바퀴가 빙글빙글. 꼬인 일도 반 바퀴 돌려서 보면 모양이 좀 달라 보여.'],
 ['정의','⚖','#a4b9bd','저울 카드야. 내 쪽 접시랑 친구 쪽 접시에 똑같이 하나씩 올려 보는 거지.'],
 ['매달린 사람','🎀','#9bb7ce','리본에 거꾸로 매달린 카드! 늘 하던 걸 거꾸로 해 보면 뭐가 보일까?'],
 ['죽음','🍂','#ba9fbd','낙엽 카드야. 무서운 거 아니야. 이제 안 입는 옷처럼 내려놔도 되는 게 하나쯤 있잖아.'],
 ['절제','🍵','#8ac5b0','찻잔 두 개 카드. 일하다 말고 차 한 모금, 그 정도 쉬는 틈이 딱 좋아.'],
 ['악마','🧸','#c18e95','곰 인형이 꼭 끌어안고 안 놔주는 카드야. 놓기 힘든 버릇이 있으면 더 쉬운 걸로 바꿔 끼워 봐.'],
 ['탑','⚡','#b1a9d9','번쩍! 계획이 와르르 무너진 날 카드야. 그래도 벽돌 몇 개는 건졌을걸?'],
 ['별','⭐','#7faac8','별 줍는 카드야. 오늘 바라는 거 하나, 우체통에 넣듯이 적어 두자.'],
 ['달','🌙','#a3a3d5','달밤 카드는 원래 잘 안 보여. 모르는 건 모르는 채로 두고 푹 자자.'],
 ['태양','☀','#e8bb69','해님 카드! 오늘 제일 웃겼던 순간 하나만 떠올려 봐. 나는 꼬리 쫓다 넘어진 거.'],
 ['심판','🔔','#bfaa8c','종이 땡땡 울리는 카드야. 지난번에 아쉬웠던 거, 이번엔 다르게 골라 보는 거지.'],
 ['세계','🌍','#8ebdb3','지구 한 바퀴 다 돈 카드야. 여기까지 온 거 진짜 잘했어. 복슬이가 쓰담쓰담.']
] as const
const expressions=['smile','wink','calm','wonder'] as const
export const majorArcana:readonly TarotCard[]=Object.freeze(entries.map(([name,symbol,color,reflection],id)=>Object.freeze({id,name,symbol,color,reflection,expression:expressions[id%expressions.length]!})))
export function shuffleTarot(random:()=>number=Math.random){
 const deck=[...majorArcana]
 for(let i=deck.length-1;i>0;i--){
  const value=random()
  const j=Number.isFinite(value)?Math.min(i,Math.max(0,Math.floor(value*(i+1)))):0
  ;[deck[i],deck[j]]=[deck[j]!,deck[i]!]
 }
 return deck
}
export type TarotCount=1|3
export function pickTarot(deck:readonly TarotCard[],selected:readonly TarotCard[],index:number,count:TarotCount){
 const card=deck[index]
 if(!Number.isInteger(index)||!card||selected.length>=count||selected.some(c=>c.id===card.id))return [...selected]
 return [...selected,card]
}
