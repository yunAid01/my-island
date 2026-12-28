// The deck itself and what a hand is worth. No turns and no players in here.
export type Suit='S'|'H'|'D'|'C'|'J'
export type Card={rank:number,suit:Suit}
export type CardMode='one'|'hula'|'doubt'|'poker'|'blackjack'
const suits=['S','H','D','C'] as const
const rankName=(r:number)=>r===0?'Joker':r===1?'A':r===11?'J':r===12?'Q':r===13?'K':String(r)
export const suitText=(s:Suit)=>({S:'♠',H:'♥',D:'♦',C:'♣',J:'★'})[s]
export const cardText=(c:Card)=>c.suit==='J'?(c.rank===14?'컬러 조커 +7':'검정 조커 +5'):rankName(c.rank)+suitText(c.suit)
export const cardRank=(c:Card)=>c.suit==='J'?(c.rank===14?'★7':'★5'):rankName(c.rank)
export function deck(jokers=false):Card[]{
 const cards:Card[]=suits.flatMap(suit=>Array.from({length:13},(_,i)=>({suit,rank:i+1})))
 if(jokers)cards.push({rank:0,suit:'J'},{rank:14,suit:'J'})
 return cards
}
export function shuffle(cards:Card[],random=Math.random){
 const copy=cards.slice()
 for(let i=copy.length-1;i>0;i--){
  const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))))
  ;[copy[i],copy[j]]=[copy[j]!,copy[i]!]
 }
 return copy
}
export function blackjackValue(hand:Card[]){
 let total=hand.reduce((n,c)=>n+Math.min(10,c.rank),0)
 if(hand.some(c=>c.rank===1)&&total+10<=21)total+=10
 return total
}
export function pokerValue(hand:Card[]){
 if(hand.length!==5)return [-1]
 const ranks=hand.map(c=>c.rank===1?14:c.rank).sort((a,b)=>b-a)
 const counts=new Map<number,number>()
 ranks.forEach(r=>counts.set(r,(counts.get(r)??0)+1))
 const groups=[...counts].sort((a,b)=>b[1]-a[1]||b[0]-a[0]),flush=hand.every(c=>c.suit===hand[0]!.suit)
 const unique=[...counts.keys()],straight=unique.length===5&&((ranks[0]! - ranks[4]!)===4||ranks.join(',')==='14,5,4,3,2')
 const high=straight&&ranks[0]===14&&ranks[1]===5?5:ranks[0]!
 const kinds=groups.map(([r])=>r)
 if(straight&&flush)return [8,high]
 if(groups[0]![1]===4)return [7,...kinds]
 if(groups[0]![1]===3&&groups[1]![1]===2)return [6,...kinds]
 if(flush)return [5,...ranks]
 if(straight)return [4,high]
 if(groups[0]![1]===3)return [3,...kinds]
 if(groups[0]![1]===2&&groups[1]![1]===2)return [2,...kinds]
 if(groups[0]![1]===2)return [1,...kinds]
 return [0,...ranks]
}
export function comparePoker(a:Card[],b:Card[]){
 const p=pokerValue(a),q=pokerValue(b)
 for(let i=0;i<Math.max(p.length,q.length);i++){const d=(p[i]??0)-(q[i]??0);if(d)return Math.sign(d)}
 return 0
}
export function validMeld(cards:Card[]){
 if(cards.length<3||cards.some(c=>c.suit==='J')||new Set(cards.map(cardText)).size!==cards.length)return false
 if(cards.every(c=>c.rank===cards[0]!.rank))return true
 const ranks=cards.map(c=>c.rank).sort((a,b)=>a-b)
 return cards.every(c=>c.suit===cards[0]!.suit)&&ranks.every((r,i)=>i===0||r===ranks[i-1]!+1)
}
export const pokerLabel=(hand:Card[])=>['하이 카드','원 페어','투 페어','트리플','스트레이트','플러시','풀하우스','포카드','스트레이트 플러시'][pokerValue(hand)[0]!]??'미완성'

// 원카드: how many cards the next seat must take. Nobody may finish on one.
export const attack=(c:Card)=>c.suit==='J'?(c.rank===14?7:5):c.rank===1?(c.suit==='S'?5:3):c.rank===2?2:0
