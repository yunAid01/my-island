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
type Play={seat:number,claim:number,cards:Card[]}
export type Round={
 mode:CardMode,turn:number,hands:[Card[],Card[]],stock:Card[],discard:Card[],pile:Card[],
 melds:[Card[][],Card[][]],claim:number,last?:Play,suit:Suit,penalty:number,
 drawn:boolean,finished:boolean,winner:number|null,note:string,dealer:Card[],results?:string[],
 declared:boolean,random:()=>number
}
const other=(s:Round)=>1-s.turn
function draw(s:Round,n=1){
 const cards:Card[]=[]
 while(n-->0){
  if(!s.stock.length&&s.discard.length>1){
   const top=s.discard.pop()!
   s.stock=shuffle(s.discard,s.random);s.discard=[top]
  }
  const next=s.stock.pop()
  if(next)cards.push(next)
 }
 return cards
}
function end(s:Round,winner:number|null,note:string){s.finished=true;s.winner=winner;s.note=note;return true}
function next(s:Round,note:string){s.turn=other(s);s.note=note;s.drawn=false;s.declared=false;return true}
function take(s:Round,indices:number[]){
 const hand=s.hands[s.turn]!
 const cards=indices.map(i=>hand[i]!)
 for(const i of [...indices].sort((a,b)=>b-a))hand.splice(i,1)
 return cards
}
function shorter(s:Round){
 const a=s.hands[0].length,b=s.hands[1].length
 return a===b?null:a<b?0:1
}
export function newRound(mode:CardMode,random=Math.random):Round{
 const s:Round={mode,turn:0,hands:[[],[]],stock:shuffle(deck(mode==='one'),random),discard:[],pile:[],melds:[[],[]],claim:1,suit:'S',penalty:0,drawn:false,finished:false,winner:null,note:'1번 플레이어부터 시작!',dealer:[],declared:false,random}
 const count=mode==='one'||mode==='hula'?7:mode==='doubt'?26:mode==='poker'?5:2
 s.hands=[draw(s,count),draw(s,count)]
 if(mode==='one'||mode==='hula'){
  // A numbered starter avoids an unexpected initial penalty or skip.
  const at=s.stock.findIndex(c=>c.suit!=='J'&&c.rank>=3&&c.rank<=10&&c.rank!==7)
  const top=at>=0?s.stock.splice(at,1)[0]!:draw(s)[0]!
  s.discard.push(top);s.suit=top.suit
 }
 if(mode==='blackjack')s.dealer=draw(s,2)
 return s
}
export function canPlay(s:Round,c:Card){
 if(s.mode!=='one')return true
 if(s.penalty)return c.rank===2||c.rank===1||c.suit==='J'
 const top=s.discard.at(-1)
 return c.suit==='J'||c.rank===7||c.suit===s.suit||c.rank===top?.rank
}
function settleBlackjack(s:Round){
 while(blackjackValue(s.dealer)<17&&s.stock.length)s.dealer.push(...draw(s))
 const total=blackjackValue(s.dealer)
 s.results=s.hands.map(h=>{
  const value=blackjackValue(h)
  if(value>21)return '버스트'
  const natural=h.length===2&&value===21,houseNatural=s.dealer.length===2&&total===21
  if(natural!==houseNatural)return natural?'승리 · 블랙잭':'패배'
  return total>21||value>total?'승리':value===total?'무승부':'패배'
 })
 const winning=s.results.map(r=>r.startsWith('승리'))
 return end(s,winning[0]===winning[1]?null:winning[0]?0:1,'딜러 '+total+'점 · 결산 완료')
}
export type Command='play'|'draw'|'meld'|'discard'|'challenge'|'accept'|'swap'|'hit'|'stand'|'declare'
export function act(s:Round,command:Command,selection:number[]=[],chosenSuit:Suit='S'):boolean{
 if(s.finished)return false
 const hand=s.hands[s.turn]!
 if(new Set(selection).size!==selection.length||selection.some(i=>!Number.isInteger(i)||i<0||i>=hand.length))return false
 const chosen=selection.map(i=>hand[i]!)
 if(s.mode==='one'){
  if(command==='declare'&&hand.length===2){s.declared=true;s.note='원카드 선언! 한 장 내세요.';return true}
  if(command==='draw'){
   const n=s.penalty||1,cards=draw(s,n);hand.push(...cards);s.penalty=0
   if(!cards.length)return end(s,shorter(s),'덱 소진 · 남은 카드 수로 결정')
   return next(s,cards.length+'장 뽑았어요.')
  }
  // Several cards of one rank may go down together; the first must match the
  // table, attacks stack, and the last card sets the suit and its effect.
  const same=chosen.every(k=>k.suit!=='J'&&k.rank===chosen[0]!.rank)
  if(command!=='play'||!chosen.length||chosen.length>1&&!same||!canPlay(s,chosen[0]!))return false
  const played=take(s,selection),c=played.at(-1)!;s.discard.push(...played)
  for(const k of played.slice(0,-1))if(k.rank===2||k.rank===1)s.penalty+=k.rank===1?(k.suit==='S'?5:3):2
  s.suit=c.suit==='J'||c.rank===7?(suits.includes(chosenSuit as typeof suits[number])?chosenSuit:'S'):c.suit
  if(!hand.length)return end(s,s.turn,'모든 카드를 냈어요!')
  // Dropping to one card with a multi-card play leaves no chance to declare.
  const forgotten=hand.length===1&&!s.declared&&played.length===1
  if(forgotten)hand.push(...draw(s,1))
  s.declared=false
  const notice=forgotten?'원카드 선언을 놓쳐 1장 추가. ':''
  if(c.suit==='J'||c.rank===2||c.rank===1){s.penalty+=c.suit==='J'?(c.rank===14?7:5):c.rank===1?(c.suit==='S'?5:3):2;return next(s,notice+'공격! 다음 사람은 '+s.penalty+'장 또는 공격 카드.')}
  if(c.rank===11||c.rank===12||c.rank===13){s.note=notice+'한 번 더!';return true}
  return next(s,notice+'카드를 냈어요.')
 }
 if(s.mode==='hula'){
  if(command==='draw'&&!s.drawn){const cards=draw(s);if(!cards.length)return end(s,shorter(s),'덱 소진 · 남은 카드 수로 결정');hand.push(...cards);s.drawn=true;s.note='세트 또는 연속 숫자를 등록하고 한 장 버리세요.';return true}
  if(command==='meld'&&s.drawn&&validMeld(chosen)){s.melds[s.turn]!.push(take(s,selection));if(!hand.length)return end(s,s.turn,'훌라!');s.note='카드를 등록했어요.';return true}
  if(command==='discard'&&s.drawn&&chosen.length===1){s.discard.push(take(s,selection)[0]!);return hand.length?next(s,'카드를 버렸어요.'):end(s,s.turn,'훌라!')}
  return false
 }
 if(s.mode==='doubt'){
  if(command==='challenge'&&s.last){
   const last=s.last,truth=last.cards.every(c=>c.rank===last.claim)
   const loser=truth?s.turn:last.seat
   s.hands[loser]!.push(...s.pile.splice(0));s.last=undefined
   if(truth&&!s.hands[last.seat]!.length)return end(s,last.seat,'정직한 마지막 카드! '+last.cards.map(cardText).join(', '))
   s.note=(truth?'정직했어요! ':'거짓말이었어요! ')+last.cards.map(cardText).join(', ')+' · '+(loser+1)+'번이 더미를 가져갑니다.'
   return true
  }
  if(command==='accept'&&s.last){const last=s.last;s.last=undefined;return !s.hands[last.seat]!.length?end(s,last.seat,'마지막 주장을 받았어요!'):(s.note='다음 숫자를 내세요.',true)}
  if(command==='play'&&chosen.length>=1&&chosen.length<=4&&!s.last){
   const cards=take(s,selection)
   s.pile.push(...cards);s.last={seat:s.turn,claim:s.claim,cards}
   s.claim=s.claim%13+1
   return next(s,rankName(s.last.claim)+' '+cards.length+'장이라고 주장했어요. 도전할까요?')
  }
  return false
 }
 if(s.mode==='poker'){
  if(command!=='swap'||chosen.length>3)return false
  take(s,selection);hand.push(...draw(s,selection.length))
  if(s.turn===0)return next(s,'1번 교환 완료. 2번 차례!')
  const d=comparePoker(...s.hands)
  return end(s,d===0?null:d>0?0:1,'5장 공개 · '+(d===0?'무승부':(d>0?'1번':'2번')+' 승리'))
 }
 if(s.mode==='blackjack'){
  if(command==='hit'){
   const cards=draw(s);if(!cards.length)return false
   hand.push(...cards)
   if(blackjackValue(hand)<21){s.note='한 장 더 뽑았어요.';return true}
  }else if(command!=='stand')return false
  if(s.turn===0)return next(s,'1번 종료. 2번 차례!')
  return settleBlackjack(s)
 }
 return false
}
export const pokerLabel=(hand:Card[])=>['하이 카드','원 페어','투 페어','트리플','스트레이트','플러시','풀하우스','포카드','스트레이트 플러시'][pokerValue(hand)[0]!]??'미완성'
