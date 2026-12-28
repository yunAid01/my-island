import {attachSpot,blackjackValue,canMeld,canPlay,pokerValue,validMeld,type Card,type Command,type Round,type Suit} from './standard-cards.ts'

// What a pet friend does with its own hand. It reads only what its seat may
// see: its cards, the table and how many cards the others hold.
export type BotMove={command:Command,selection:number[],suit:Suit}
const move=(command:Command,selection:number[]=[],suit:Suit='S'):BotMove=>({command,selection,suit})
const all=(hand:readonly Card[])=>hand.map((_,i)=>i)
function groups(hand:readonly Card[]){
 const by=new Map<number,number[]>()
 hand.forEach((c,i)=>{if(c.suit!=='J')by.set(c.rank,[...by.get(c.rank)??[],i])})
 return [...by.values()].sort((a,b)=>b.length-a.length)
}
const favourite=(hand:readonly Card[],without:number[]):Suit=>{
 const count=(s:Suit)=>hand.filter((c,i)=>c.suit===s&&!without.includes(i)).length
 return (['S','H','D','C'] as const).reduce((a,b)=>count(b)>count(a)?b:a)
}
function one(s:Round,hand:Card[]){
 if(hand.length===2&&!s.declared&&hand.some(c=>canPlay(s,c)))return move('declare')
 const open=all(hand).filter(i=>canPlay(s,hand[i]!))
 if(!open.length)return move('draw')
 // Keep jokers and sevens for when nothing else fits.
 const cost=(i:number)=>hand[i]!.suit==='J'?3:hand[i]!.rank===7?2:hand[i]!.rank<3?1:0
 const first=open.reduce((a,b)=>cost(b)<cost(a)?b:a),c=hand[first]!
 const same=c.suit==='J'?[]:all(hand).filter(i=>i!==first&&hand[i]!.suit!=='J'&&hand[i]!.rank===c.rank)
 const chosen=[first,...same];return move('play',chosen,favourite(hand,chosen))
}
function melds(hand:readonly Card[]){
 const same=groups(hand)[0];if(same&&same.length>2)return same
 for(const i of all(hand)){
  const run=[i];for(;;){const c=hand[run.at(-1)!]!,n=hand.findIndex(k=>k.suit===c.suit&&k.rank===c.rank+1);if(n<0)break;run.push(n)}
  if(validMeld(run.map(k=>hand[k]!)))return run
 }
 return undefined
}
function hula(s:Round,hand:Card[]){
 if(!s.drawn){
  const top=s.discard.at(-1)
  if(top)for(const g of groups(hand))if(g.length>1&&validMeld([...g.map(i=>hand[i]!),top]))return move('thanks',g)
  return move('draw')
 }
 const set=melds(hand)??all(hand).filter(i=>canMeld([hand[i]!])).slice(0,1)
 if(set.length)return move('meld',set)
 if(s.melds[s.turn]!.length){const i=hand.findIndex(c=>attachSpot(s.melds,c));if(i>=0)return move('attach',[i])}
 // Throw the card that has the fewest neighbours.
 const near=(c:Card)=>hand.filter(k=>k!==c&&(k.rank===c.rank||k.suit===c.suit&&Math.abs(k.rank-c.rank)<3)).length
 return move('discard',[all(hand).reduce((a,b)=>near(hand[b]!)-hand[b]!.rank/99<near(hand[a]!)-hand[a]!.rank/99?b:a)])
}
function doubt(s:Round,hand:Card[],rand:()=>number){
 if(s.last){
  const {claim,cards,seat}=s.last,mine=hand.filter(c=>c.rank===claim).length
  const sure=mine+cards.length>4,wary=s.hands[seat]!.length===0?.75:mine+cards.length===4?.45:cards.length>2?.3:.1
  return move(sure||rand()<wary?'challenge':'accept')
 }
 const honest=all(hand).filter(i=>hand[i]!.rank===s.claim).slice(0,4)
 if(honest.length&&(honest.length===hand.length||rand()<.85))return move('play',honest)
 // A small lie with cards whose number comes round last.
 const wait=(c:Card)=>(c.rank-s.claim+13)%13
 return move('play',[...honest,...all(hand).filter(i=>!honest.includes(i)).sort((a,b)=>wait(hand[b]!)-wait(hand[a]!)).slice(0,1)].slice(0,4))
}
function poker(s:Round,hand:Card[],rand:()=>number){
 const [kind]=pokerValue(hand),keep=groups(hand).filter(g=>g.length>1).flat()
 if(kind!>=3&&!s.raised?.includes(s.turn)&&(s.mult??1)<3&&rand()<.6)return move('raise')
 if(kind!>=4)return move('swap')
 const high=(i:number)=>hand[i]!.rank===1?14:hand[i]!.rank
 const rest=all(hand).filter(i=>!keep.includes(i)).sort((a,b)=>high(a)-high(b))
 return move('swap',rest.slice(0,3))
}
export function cardBot(s:Round,rand:()=>number=Math.random):BotMove{
 const hand=s.hands[s.turn]!
 return s.mode==='one'?one(s,hand):s.mode==='hula'?hula(s,hand):s.mode==='doubt'?doubt(s,hand,rand):s.mode==='poker'?poker(s,hand,rand):
  move(blackjackValue(hand)<17?'hit':'stand')
}
