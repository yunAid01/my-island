// Twenty-two original puppy cards; they are prompts for play and reflection, not predictions.
export type TarotCard={id:number,name:string,symbol:string,color:string,reflection:string,expression:'smile'|'wink'|'calm'|'wonder'}
const entries=[
 ['바보','🎒','#83bbaf','새로운 일에 마음이 간다면, 부담 없는 작은 첫걸음을 골라 봐요.'],
 ['마법사','🪄','#d4a16b','지금 가진 도구와 재능 중 하나를 활용해 봐요.'],
 ['여사제','📖','#9694c7','조용히 내 마음이 원하는 것이 무엇인지 살펴봐요.'],
 ['여황제','🌷','#d19aab','자신에게도 따뜻한 돌봄을 선물해 봐요.'],
 ['황제','👑','#cd886b','오늘 도움이 되는 작은 생활 규칙을 만들어 봐요.'],
 ['교황','🔑','#c8ae7d','아끼는 사람에게 좋은 조언을 구하거나 경험을 나눠 봐요.'],
 ['연인','💗','#e29da8','내가 소중하게 여기는 관계와 마음을 떠올려 봐요.'],
 ['전차','🏁','#7baec2','한 번에 모든 것을 하려 하지 말고 한 방향을 정해 봐요.'],
 ['힘','🦴','#e0b16f','부드러운 말과 인내가 도움이 된 순간을 기억해 봐요.'],
 ['은둔자','🏮','#a8a7b8','잠깐 혼자 조용히 쉬면서 생각을 정리해 봐요.'],
 ['운명의 수레바퀴','☸','#dab679','뜻대로 되지 않은 일도 다른 관점에서 바라봐요.'],
 ['정의','⚖','#a4b9bd','나와 다른 사람의 입장을 똑같이 살펴봐요.'],
 ['매달린 사람','🎀','#9bb7ce','잠시 멈추고 익숙한 일을 다른 방식으로 보아 봐요.'],
 ['죽음','🍂','#ba9fbd','이제는 놓아도 괜찮을 오래된 습관 하나를 생각해 봐요.'],
 ['절제','🍵','#8ac5b0','일과 휴식이 균형을 이루도록 작은 여유를 만들어 봐요.'],
 ['악마','🧸','#c18e95','나를 붙잡는 습관이 있다면 가벼운 대안을 골라 봐요.'],
 ['탑','⚡','#b1a9d9','예상과 달랐던 상황에서도 배운 점을 찾아봐요.'],
 ['별','⭐','#7faac8','오늘의 작고 소중한 희망을 말이나 글로 남겨 봐요.'],
 ['달','🌙','#a3a3d5','모르는 것은 모른다고 두고 마음을 편히 해 봐요.'],
 ['태양','☀','#e8bb69','기분 좋았던 사소한 순간 하나를 기억해 봐요.'],
 ['심판','🔔','#bfaa8c','지나간 일에서 배운 점으로 나만의 다음 선택을 해 봐요.'],
 ['세계','🌍','#8ebdb3','지금까지 해온 일을 살펴보고 수고한 나를 칭찬해 봐요.']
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
