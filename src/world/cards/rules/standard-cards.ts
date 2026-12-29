import {attack,blackjackValue,cardText,comparePoker,deck,shuffle,validMeld,type Card,type CardMode,type Suit} from './playing-cards.ts'
export * from './playing-cards.ts'

// Trump games for two to five seats. Turns, hands and the table live here; a
// screen or a server only passes a seat's command in.
type Play={seat:number,claim:number,cards:Card[]}
export type Command='play'|'draw'|'meld'|'attach'|'thanks'|'discard'|'challenge'|'accept'|'swap'|'raise'|'hit'|'stand'|'declare'
export type Round={
 mode:CardMode,turn:number,hands:Card[][],stock:Card[],discard:Card[],pile:Card[],
 melds:Card[][][],claim:number,last?:Play,suit:Suit,penalty:number,
 drawn:boolean,finished:boolean,winner:number|null,note:string,dealer:Card[],results?:string[],
 declared:boolean,random:()=>number,
 // Which way the turn travels, how much the round is worth, who raised and
 // everyone who shares a win.
 way?:1|-1,mult?:number,claims?:number,raised?:number[],winners?:number[]
}
export const mostRaises=2
// A long bluff is called off after this many claims; the shortest hand wins.
export const mostClaims=60
const suits=['S','H','D','C'] as const
const rankName=(r:number)=>cardText({rank:r,suit:'S'}).slice(0,-1)
const seated=(s:Round,step=1)=>{const n=s.hands.length;return ((s.turn+step*(s.way??1))%n+n)%n}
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
function end(s:Round,winners:number[],note:string){
 s.finished=true;s.winners=winners;s.winner=winners.length===1?winners[0]!:null;s.note=note;return true
}
function pass(s:Round,note:string,step=1){s.turn=seated(s,step);s.note=note;s.drawn=false;s.declared=false;return true}
function take(s:Round,indices:number[]){
 const hand=s.hands[s.turn]!,cards=indices.map(i=>hand[i]!)
 for(const i of [...indices].sort((a,b)=>b-a))hand.splice(i,1)
 return cards
}
function shortest(s:Round){
 const least=Math.min(...s.hands.map(h=>h.length)),who=s.hands.flatMap((h,i)=>h.length===least?[i]:[])
 return who.length===s.hands.length?[]:who
}
export function newRound(mode:CardMode,random=Math.random,seats=2):Round{
 const all=Array.from({length:seats},(_,i)=>i)
 const s:Round={mode,turn:0,hands:[],stock:shuffle(deck(mode==='one'),random),discard:[],pile:[],melds:all.map(()=>[]),claim:1,suit:'S',penalty:0,
  drawn:false,finished:false,winner:null,note:'1번 자리부터 시작!',dealer:[],declared:false,random,way:1,mult:1,raised:[]}
 // Doubt deals the whole deck; the first seats may hold one card more.
 const count=(i:number)=>mode==='doubt'?Math.floor(52/seats)+(i<52%seats?1:0):mode==='one'||mode==='hula'?7:mode==='poker'?5:2
 s.hands=all.map(i=>draw(s,count(i)))
 if(mode==='one'||mode==='hula'){
  // A numbered starter avoids an unexpected initial penalty or skip.
  const at=s.stock.findIndex(c=>c.suit!=='J'&&c.rank>=3&&c.rank<=10&&c.rank!==7)
  const top=at>=0?s.stock.splice(at,1)[0]!:draw(s)[0]!
  s.discard.push(top);s.suit=top.suit
 }
 if(mode==='blackjack')s.dealer=draw(s,2)
 return s
}
export function canPlay(s:Pick<Round,'mode'|'penalty'|'discard'|'suit'>,c:Card){
 if(s.mode!=='one')return true
 if(s.penalty)return c.rank===2||c.rank===1||c.suit==='J'
 const top=s.discard.at(-1)
 return c.suit==='J'||c.rank===7||c.suit===s.suit||c.rank===top?.rank
}
function one(s:Round,command:Command,selection:number[],chosen:Card[],wish:Suit){
 const hand=s.hands[s.turn]!
 if(command==='declare'&&hand.length===2){s.declared=true;s.note='원카드 선언! 한 장 내세요.';return true}
 if(command==='draw'){
  const cards=draw(s,s.penalty||1);hand.push(...cards);s.penalty=0
  return cards.length?pass(s,cards.length+'장 뽑았어요.'):end(s,shortest(s),'덱 소진 · 남은 카드 수로 결정')
 }
 // Several cards of one rank may go down together; the first must match the
 // table, attacks stack, and the last card sets the suit and its effect.
 const same=chosen.every(k=>k.suit!=='J'&&k.rank===chosen[0]!.rank)
 if(command!=='play'||!chosen.length||chosen.length>1&&!same||!canPlay(s,chosen[0]!)||chosen.length===hand.length&&attack(chosen[0]!))return false
 const played=take(s,selection),c=played.at(-1)!;s.discard.push(...played)
 s.penalty+=played.reduce((n,k)=>n+attack(k),0)
 s.suit=c.suit==='J'||c.rank===7?(suits.find(k=>k===wish)??'S'):c.suit
 if(!hand.length)return end(s,[s.turn],'모든 카드를 냈어요!')
 // Dropping to one card with a multi-card play leaves no chance to declare.
 const forgotten=hand.length===1&&!s.declared&&played.length===1
 if(forgotten)hand.push(...draw(s,1))
 s.declared=false
 const notice=forgotten?'원카드 선언을 놓쳐 1장 추가. ':''
 if(attack(c))return pass(s,notice+'공격! 다음 사람은 '+s.penalty+'장 또는 공격 카드.')
 // J skips one seat, Q turns the table around, K plays again. Between two
 // people all three come back to the same hand.
 if(c.rank===13||(c.rank===11||c.rank===12)&&s.hands.length===2){s.note=notice+'한 번 더!';return true}
 if(c.rank===11)return pass(s,notice+'한 사람 건너뛰어요.',2)
 if(c.rank===12){s.way=s.way===-1?1:-1;return pass(s,notice+'도는 방향이 바뀌었어요.')}
 return pass(s,notice+'카드를 냈어요.')
}
// A lone seven opens like a set does; its neighbours can be added later.
export const canMeld=(cards:Card[])=>validMeld(cards)||cards.length===1&&cards[0]!.rank===7
export const attachSpot=(melds:readonly (readonly (readonly Card[])[])[],c:Card)=>{
 for(const [seat,sets] of melds.entries())for(const [i,set] of sets.entries()){
  if(set.length>1?validMeld([...set,c]):c.suit===set[0]!.suit&&Math.abs(c.rank-7)===1||c.rank===7&&c.suit!==set[0]!.suit)return {seat,i}
 }
 return undefined
}
function hula(s:Round,command:Command,selection:number[],chosen:Card[]){
 const hand=s.hands[s.turn]!,mine=s.melds[s.turn]!
 const won=(all:boolean)=>{if(all)s.mult=2;return end(s,[s.turn],all?'훌라! 한 번에 모두 내려놓았어요.':'손패를 모두 내려놓았어요!')}
 if(command==='draw'&&!s.drawn){
  const cards=draw(s);if(!cards.length)return end(s,shortest(s),'덱 소진 · 남은 카드 수로 결정')
  hand.push(...cards);s.drawn=true;s.note='등록할 카드를 고르거나 한 장 버리세요.';return true
 }
 // "Thank you": the card just thrown away completes a set in my hand.
 if(command==='thanks'&&!s.drawn&&s.discard.length&&chosen.length>1&&validMeld([...chosen,s.discard.at(-1)!])){
  const fresh=!mine.length&&chosen.length===hand.length;mine.push([...take(s,selection),s.discard.pop()!]);s.drawn=true
  s.note='땡큐! 버린 카드로 등록했어요.';return hand.length>0||won(fresh)
 }
 if(!s.drawn)return false
 if(command==='meld'&&canMeld(chosen)){
  const fresh=!mine.length;mine.push(take(s,selection))
  s.note='카드를 등록했어요.';return hand.length?true:won(fresh)
 }
 if(command==='attach'&&mine.length&&chosen.length===1){
  const at=attachSpot(s.melds,chosen[0]!);if(!at)return false
  s.melds[at.seat]![at.i]!.push(take(s,selection)[0]!);s.melds[at.seat]![at.i]!.sort((a,b)=>a.rank-b.rank)
  s.note='등록된 카드에 붙였어요.';return hand.length?true:won(false)
 }
 if(command==='discard'&&chosen.length===1){s.discard.push(take(s,selection)[0]!);return hand.length?pass(s,'카드를 버렸어요.'):won(false)}
 return false
}
function doubt(s:Round,command:Command,selection:number[],chosen:Card[]){
 const last=s.last
 if(last&&command==='challenge'){
  const truth=last.cards.every(c=>c.rank===last.claim),loser=truth?s.turn:last.seat
  s.hands[loser]!.push(...s.pile.splice(0));s.last=undefined
  if(!s.hands[last.seat]!.length)return end(s,[last.seat],'정직한 마지막 카드! '+last.cards.map(cardText).join(', '))
  if((s.claims??0)>=mostClaims)return end(s,shortest(s),'오래 겨뤘어요 · 남은 카드 수로 결정')
  s.turn=last.seat
  return pass(s,(truth?'정직했어요! ':'거짓말이었어요! ')+last.cards.map(cardText).join(', ')+' · '+(loser+1)+'번 자리가 더미를 가져갑니다.')
 }
 // Everyone else is asked once, in turn, before the claim stands.
 if(last&&command==='accept'){
  if(seated(s)!==last.seat)return pass(s,rankName(last.claim)+' '+last.cards.length+'장, 다음 사람은 믿을까요?')
  s.last=undefined
  if(!s.hands[last.seat]!.length)return end(s,[last.seat],'마지막 주장을 모두 믿었어요!')
  if((s.claims??0)>=mostClaims)return end(s,shortest(s),'오래 겨뤘어요 · 남은 카드 수로 결정')
  s.turn=last.seat;return pass(s,'다음 숫자를 내세요.')
 }
 if(last||command!=='play'||chosen.length<1||chosen.length>4)return false
 const cards=take(s,selection)
 s.pile.push(...cards);s.last={seat:s.turn,claim:s.claim,cards};s.claim=s.claim%13+1;s.claims=(s.claims??0)+1
 return pass(s,rankName(s.last.claim)+' '+cards.length+'장이라고 주장했어요. 도전할까요?')
}
function poker(s:Round,command:Command,selection:number[]){
 const hand=s.hands[s.turn]!
 if(command==='raise'){
  if(s.raised?.includes(s.turn)||(s.mult??1)>mostRaises)return false
  s.raised=[...s.raised??[],s.turn];s.mult=(s.mult??1)+1;s.note='판이 '+s.mult+'배로 커졌어요!';return true
 }
 if(command!=='swap'||selection.length>3)return false
 take(s,selection);hand.push(...draw(s,selection.length))
 if(s.turn<s.hands.length-1)return pass(s,(s.turn+1)+'번 자리 교환 완료.')
 const best=s.hands.reduce((a,b)=>comparePoker(a,b)<0?b:a),who=s.hands.flatMap((h,i)=>comparePoker(h,best)===0?[i]:[])
 return end(s,who,'5장 공개 · '+(who.length>1?'무승부':(who[0]!+1)+'번 자리 승리'))
}
function blackjack(s:Round,command:Command){
 const hand=s.hands[s.turn]!
 if(command==='hit'){
  const cards=draw(s);if(!cards.length)return false
  hand.push(...cards)
  if(blackjackValue(hand)<21){s.note='한 장 더 뽑았어요.';return true}
 }else if(command!=='stand')return false
 if(s.turn<s.hands.length-1)return pass(s,(s.turn+1)+'번 자리 종료.')
 while(blackjackValue(s.dealer)<17&&s.stock.length)s.dealer.push(...draw(s))
 const total=blackjackValue(s.dealer),house=s.dealer.length===2&&total===21
 s.results=s.hands.map(h=>{
  const value=blackjackValue(h),natural=h.length===2&&value===21
  if(value>21)return '버스트'
  if(natural!==house)return natural?'승리 · 블랙잭':'패배'
  return total>21||value>total?'승리':value===total?'무승부':'패배'
 })
 return end(s,s.results.flatMap((r,i)=>r.startsWith('승리')?[i]:[]),'딜러 '+total+'점 · 결산 완료')
}
export function act(s:Round,command:Command,selection:number[]=[],chosenSuit:Suit='S'):boolean{
 if(s.finished)return false
 const hand=s.hands[s.turn]!
 if(new Set(selection).size!==selection.length||selection.some(i=>!Number.isInteger(i)||i<0||i>=hand.length))return false
 const chosen=selection.map(i=>hand[i]!)
 return s.mode==='one'?one(s,command,selection,chosen,chosenSuit):s.mode==='hula'?hula(s,command,selection,chosen):
  s.mode==='doubt'?doubt(s,command,selection,chosen):s.mode==='poker'?poker(s,command,selection):blackjack(s,command)
}
