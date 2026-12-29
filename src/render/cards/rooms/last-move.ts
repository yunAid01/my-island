import {cardText,cardRank} from '../../../world/cards/rules/standard-cards.ts'
import {jewelNames,sum} from '../../../world/cards/rules/jewels.ts'
import {stallName} from '../art/gem-faces.ts'
import type {LiveGame} from './turn.ts'

// What the player before me has just done, in a few words. Told only from what
// everyone at the table can see.
export function lastMove(b:LiveGame,a:LiveGame):{seat:number,text:string}|undefined{
 const seat=b.turn,d=a.handCounts[seat]!-b.handCounts[seat]!,say=(text:string)=>({seat,text})
 if(b.finished)return
 if(a.kind==='joker'&&b.kind==='joker')return say(a.pairs[seat]!>b.pairs[seat]!?'뽑아서 짝을 맞췄어요!':'한 장 뽑았어요')
 if(a.kind==='gems'&&b.kind==='gems'){
  const had=b.gem.owned[seat]!,bought=a.gem.owned[seat]!.find(id=>!had.includes(id)),guest=a.gem.hosted[seat]!.length>b.gem.hosted[seat]!.length
  if(bought!==undefined)return say(stallName(bought)+' 샀어요'+(guest?', 손님도 왔어요!':''))
  if(a.gem.kept[seat]!.length>b.gem.kept[seat]!.length)return say('카드 한 장 찜했어요')
  const chips=a.gem.wallets[seat]!.map((n,i)=>n-b.gem.wallets[seat]![i]!)
  return say(sum(chips)>0?chips.flatMap((n,i)=>n>0?[jewelNames[i]+(n>1?' '+n:'')]:[]).join(', ')+' 칩 가져갔어요':sum(chips)<0?'칩을 돌려놨어요':'쉬어 가요')
 }
 if(a.kind==='hwatu'&&b.kind==='hwatu'){
  if(a.go[seat]!>b.go[seat]!)return say('고!')
  if(b.phase==='decision')return say('스톱!')
  const won=a.captured[seat]!.length-b.captured[seat]!.length
  return say(a.phase==='match'?'어느 패를 가져갈까…':won>0?won+'장 가져갔어요!':'한 장 내려놨어요')
 }
 if(a.kind!=='standard'||b.kind!=='standard')return
 const top=a.discardTop?cardText(a.discardTop):'',other=top!==(b.discardTop?cardText(b.discardTop):'')
 if(a.mode==='one')return say(d<0?top+(d<-1?' 등 '+-d+'장':'')+' 냈어요':d>0?d+'장 가져갔어요':'원카드!')
 if(a.mode==='hula')return say(d>0?'한 장 뽑았어요':other&&d===0?'땡큐!':other&&d===-1?top+' 버렸어요':b.discardTop&&other?'땡큐!':-d+'장 내려놨어요')
 if(a.mode==='doubt'){
  if(!b.last)return say(a.last?'“'+cardRank({rank:a.last.claim,suit:'S'})+' '+a.last.count+'장이야!”':'냈어요')
  return say(a.pileCount<b.pileCount?'다우트!':'믿을게요')
 }
 if(a.mode==='poker')return say(a.raised.length>b.raised.length?'판 키우기!':'카드를 골랐어요')
 return say(d>0?'한 장 더!':'그만!')
}
