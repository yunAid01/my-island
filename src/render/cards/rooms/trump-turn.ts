import {attachSpot,attack,blackjackValue,canMeld,canPlay,cardRank,cardText,mostRaises,pokerLabel,suitText,validMeld,type Card,type Suit} from '../../../world/cards/rules/standard-cards.ts'
import {faceId} from '../art/card-atlas.ts'
import {standardScene} from '../table/card-scenes.ts'
import type {GameOf,Shown,Turn} from './turn.ts'

type Game=GameOf<'standard'>
const named=(rank:number)=>cardRank({rank,suit:'S'})
const wild=(c:Card)=>c.suit==='J'||c.rank===7
const together=(cards:readonly Card[])=>cards.every(c=>c.suit!=='J'&&c.rank===cards[0]!.rank)
// Which cards of my hand can do something right now. Undefined means that the
// question makes no sense yet, so nothing is lit and nothing is shaded.
export function openCards(g:Game):Set<number>|undefined{
 const all=g.hand.map((_,i)=>i)
 if(g.mode==='one'){
  const fits={mode:g.mode,penalty:g.penalty,suit:g.suit,discard:g.discardTop?[g.discardTop]:[]}
  return new Set(all.filter(i=>canPlay(fits,g.hand[i]!)&&!(all.length===1&&attack(g.hand[i]!))))
 }
 if(g.mode==='doubt')return g.last?undefined:new Set(all.filter(i=>g.hand[i]!.rank===g.claim))
 if(g.mode!=='hula'||!g.drawn)return
 const open=new Set<number>()
 for(const i of all){
  const c=g.hand[i]!,same=all.filter(j=>g.hand[j]!.rank===c.rank&&c.suit!=='J')
  if(canMeld([c])||attachSpot(g.melds,c))open.add(i)
  if(same.length>2)same.forEach(j=>open.add(j))
  const run=[0,1,2].map(k=>all.find(j=>g.hand[j]!.suit===c.suit&&g.hand[j]!.rank===c.rank+k))
  if(run.every(j=>j!==undefined)&&validMeld(run.map(j=>g.hand[j!]!)))run.forEach(j=>open.add(j!))
 }
 return open
}
function oneKeys(g:Game,t:Turn,picks:Card[],open:Set<number>){
 const chosen=[...t.picked],first=chosen[0]
 if(g.hand.length===2)t.key({label:g.declared?'선언했어요':'원카드!',off:g.declared,mark:'declare',glow:!g.declared},()=>t.act('declare',[]))
 // A wild card asks for its suit in the same tap that plays it.
 if(first!==undefined&&open.has(first)&&wild(picks[0]!))for(const s of ['S','H','D','C'] as const)t.key({label:suitText(s)+' 로 바꾸기',mark:'suit-'+s},()=>t.act('play',chosen,s))
 else t.key({label:picks.length>1?picks.length+'장 내기':'카드 내기',off:first===undefined||!open.has(first),mark:'play'},()=>t.act('play',chosen))
 t.key({label:g.penalty?g.penalty+'장 받기':'한 장 뽑기',quiet:true,mark:'draw',glow:!open.size},()=>t.act('draw',[]))
}
function hulaKeys(g:Game,t:Turn,picks:Card[]){
 const chosen=[...t.picked]
 if(!g.drawn){
  const thanks=!!g.discardTop&&picks.length>1&&validMeld([...picks,g.discardTop])
  t.key({label:'땡큐!',off:!thanks,mark:'thanks',glow:thanks},()=>t.act('thanks'));t.key({label:'한 장 뽑기',quiet:true,mark:'draw'},()=>t.act('draw',[]));return
 }
 const meld=chosen.length>0&&canMeld(picks),attach=picks.length===1&&!!attachSpot(g.melds,picks[0]!)
 t.key({label:'등록',off:!meld,mark:'meld',glow:meld},()=>t.act('meld'))
 t.key({label:'붙이기',off:!attach,mark:'attach',glow:attach},()=>t.act('attach'))
 t.key({label:'한 장 버리기',quiet:true,off:picks.length!==1,mark:'discard'},()=>t.act('discard'))
}
const hint=(g:Game,picks:Card[])=>g.mode==='one'?g.note+' · 지금 '+suitText(g.suit)+(g.penalty?' · 공격 '+g.penalty+'장':'')+(g.way<0?' · 거꾸로':''):
 g.mode==='doubt'?g.last?'"'+named(g.last.claim)+' '+g.last.count+'장이야!" 믿을까요?':'이번에 낼 숫자는 '+named(g.claim)+(picks.some(c=>c.rank!==g.claim)?' · 몰래 다른 카드를 섞었어요':''):
 g.mode==='blackjack'?'내 카드 '+blackjackValue(g.hand)+'점':g.mode==='poker'?'내 족보: '+pokerLabel(g.hand)+(g.mult>1?' · 판이 ×'+g.mult:''):g.note
export function trumpTurn(g:Game,t:Turn):Shown{
 const top=g.discardTop?faceId(g.discardTop):''
 if(top&&t.trail.at(-1)!==top)t.trail.splice(0,t.trail.length,...[...t.trail.filter(f=>f!==top),top].slice(-9))
 const live=t.mine&&!t.covered,open=live?openCards(g):undefined,picks=[...t.picked].map(i=>g.hand[i]!).filter(Boolean)
 const pick=(i:number)=>{
  if(g.mode==='one'){
   // The second tap on a lifted card plays it; another number starts afresh.
   if(t.picked.has(i)&&open!.has([...t.picked][0]!)&&!wild(g.hand[i]!))return t.act('play')
   if(t.picked.has(i))t.picked.delete(i)
   else{if(!together([...picks,g.hand[i]!]))t.picked.clear();t.picked.add(i)}
   return t.redraw()
  }
  if(!t.picked.delete(i))t.picked.add(i);t.redraw()
 }
 const toss=(i:number)=>{
  const set=t.picked.has(i)?[...t.picked]:[i]
  if(g.mode==='hula'?!g.drawn||set.length!==1:g.mode==='doubt'?!!g.last||set.length>4:!open?.has(set[0]!))return t.tell('지금은 이 카드를 낼 수 없어요.')
  if(g.mode==='one'&&wild(g.hand[set[0]!]!)){t.picked.clear();set.forEach(n=>t.picked.add(n));return t.redraw()}
  t.act(g.mode==='hula'?'discard':'play',set)
 }
 if(live){
  if(g.mode==='one')oneKeys(g,t,picks,open!)
  else if(g.mode==='hula')hulaKeys(g,t,picks)
  else if(g.mode==='doubt'){
   if(g.last){t.key({label:'믿기',quiet:true,mark:'accept'},()=>t.act('accept',[]));t.key({label:'다우트!',mark:'challenge'},()=>t.act('challenge',[]))}
   else t.key({label:picks.length?picks.length+'장 뒤집어 내기':'뒤집어 내기',off:picks.length<1||picks.length>4,mark:'play'},()=>t.act('play'))
  }else if(g.mode==='poker'){
   if(g.mult<=mostRaises&&!g.raised.includes(t.seat))t.key({label:'판 키우기 ×'+(g.mult+1),quiet:true,mark:'raise'},()=>t.act('raise',[]))
   t.key({label:picks.length?picks.length+'장 바꾸기':'그대로 갈래요',off:picks.length>3,mark:'swap'},()=>t.act('swap'))
  }else{t.key({label:'한 장 더',mark:'hit'},()=>t.act('hit',[]));t.key({label:'그만',quiet:true,mark:'stand'},()=>t.act('stand',[]))}
 }
 const drawing=g.mode==='one'||g.mode==='hula'&&!g.drawn||g.mode==='blackjack',ready=g.mode==='one'&&live&&picks.length>0&&open!.has([...t.picked][0]!)&&!wild(picks[0]!)
 const scene=standardScene({...g,hand:t.covered?g.hand.map(()=>undefined):g.hand},t.seat,t.others,t.room,{picked:t.picked,order:[...t.picked],trail:t.trail,label:cardText,
  ...(open?.size?{open}:{}),drawHint:g.mode==='hula'||g.mode==='blackjack'||!open?.size,...(ready?{top:()=>t.act('play')}:{}),
  ...(live&&drawing?{draw:()=>t.act(g.mode==='blackjack'?'hit':'draw',[])}:{}),...(live&&g.mode!=='blackjack'?{pick}:{}),...(live&&(g.mode==='one'||g.mode==='hula'||g.mode==='doubt')?{toss}:{})})
 return {scene,note:t.covered?'다른 사람은 잠깐 돌아서 주세요.':hint(g,picks),
  tag:i=>g.finished&&g.mode==='poker'?pokerLabel(g.revealedHands![i]!):g.finished&&g.mode==='blackjack'?g.values![i]+'점 · '+(g.results?.[i]??''):g.handCounts[i]+'장'}
}
