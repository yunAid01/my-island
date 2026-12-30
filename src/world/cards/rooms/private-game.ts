import {act,blackjackValue,newRound,type CardMode,type Command,type Round,type Suit} from '../rules/standard-cards.ts'
import {jewelBot} from '../rules/jewel-bot.ts'
import {jewelGoal,jewelPlay,jewelScore,jewelStart,jewelView,jewelWinners,type JewelState} from '../rules/jewels.ts'
import {jokerFrom,jokerLoser,jokerNext,jokerOver,jokerPlay,jokerStart,jokerWinner,type JokerState} from '../rules/fair-cards.ts'
import {gostopBot,gostopLegal,gostopView,playGostop,startGostop,type GostopAction,type GostopState} from '../rules/gostop.ts'
import {cardBot} from '../rules/bots.ts'
import {settle,type Verdict} from './wager.ts'

export const onlineModes=['one','hula','doubt','poker','blackjack','joker','matgo','gostop','gems'] as const
export type OnlineMode=typeof onlineModes[number]
export const onlineNames:Record<OnlineMode,string>={one:'원카드',hula:'훌라',doubt:'다우트',poker:'포커',blackjack:'블랙잭',joker:'도둑잡기',matgo:'맞고',gostop:'고스톱',gems:'반짝 보석 공방'}
// Everything but the flower cards seats two to five.
export const mostSeats=(mode:OnlineMode)=>mode==='matgo'?2:mode==='gostop'?3:5
export const leastSeats=(mode:OnlineMode)=>mode==='gostop'?3:2
export const onlineSeats=leastSeats
export const standard=(mode:OnlineMode):mode is CardMode=>!['joker','matgo','gostop','gems'].includes(mode)
export type Action='match'|'go'|'stop'|'shake'|'bomb'|'flip'|Command
export type Move={command:Action,selection:number[],suit:Suit}
export type PrivateGame={kind:'standard',round:Omit<Round,'random'>}|{kind:'joker',state:JokerState,turn:number}|{kind:'hwatu',state:GostopState}|
 {kind:'gems',state:JewelState,turn:number,wins:number[],turns:number}

export function deal(mode:OnlineMode,seats:number,rand:()=>number):PrivateGame{
 if(mode==='gems')return {kind:'gems',state:jewelStart(seats,rand),turn:0,wins:[],turns:0}
 if(mode==='joker'){const state=jokerStart(rand,seats);return {kind:'joker',state,turn:state.hands.findIndex(h=>h.length)}}
 if(mode==='matgo'||mode==='gostop')return {kind:'hwatu',state:startGostop(mode==='matgo'?2:3,rand)}
 const {random:_,...round}=newRound(mode,rand,seats)
 return {kind:'standard',round}
}
export const seatsOf=(g:PrivateGame)=>g.kind==='standard'?g.round.hands.length:g.kind==='gems'?g.state.wallets.length:g.state.hands.length
export const turnOf=(g:PrivateGame)=>g.kind==='standard'?g.round.turn:g.kind==='hwatu'?g.state.turn:g.turn
export const overOf=(g:PrivateGame)=>g.kind==='standard'?g.round.finished:g.kind==='joker'?jokerOver(g.state):g.kind==='gems'?g.wins.length>0:g.state.phase==='ended'
const longest=400
export function move(g:PrivateGame,seat:number,c:Move,rand:()=>number):PrivateGame|null{
 if(turnOf(g)!==seat||overOf(g))return null
 if(g.kind==='standard'){
  if(['match','go','stop','shake','bomb','flip'].includes(c.command))return null
  const round:Round={...structuredClone(g.round),random:rand}
  if(!act(round,c.command as Command,c.selection,c.suit))return null
  const {random:_,...stored}=round;return {kind:'standard',round:stored}
 }
 const only=c.selection.length===1?c.selection[0]!:-1
 if(g.kind==='joker'){
  const state=structuredClone(g.state)
  return c.command==='draw'&&jokerPlay(state,seat,only,rand)?{kind:'joker',state,turn:jokerOver(state)?seat:jokerNext(state,seat)}:null
 }
 if(g.kind==='gems'){
  const state=structuredClone(g.state),done=c.command==='play'?jewelPlay(state,seat,c.selection):undefined
  if(done===undefined)return null
  if(!done)return {...g,state}
  // Everyone gets the same number of turns before the points are counted.
  const n=state.wallets.length,turns=g.turns+1,over=seat===n-1&&state.wallets.some((_,i)=>jewelScore(state,i)>=jewelGoal)||turns>=longest
  return {kind:'gems',state,turn:over?seat:(seat+1)%n,turns,wins:over?jewelWinners(state):[]}
 }
 const [card=-1,match]=c.selection,type=c.command
 const action:GostopAction|null=type==='play'&&c.selection.length>0&&c.selection.length<3?{type,card,...(match===undefined?{}:{match})}:
  (type==='match'||type==='shake'||type==='bomb')&&only>=0?{type,card:only}:(type==='go'||type==='stop'||type==='flip')&&!c.selection.length?{type}:null
 const state=action?playGostop(g.state,seat,action):null
 return state?{kind:'hwatu',state}:null
}
// A pet friend's whole step, chosen from what its own seat may see.
export function petMove(g:PrivateGame,rand:()=>number):PrivateGame|null{
 const seat=turnOf(g),pick=(command:Action,selection:number[]=[],suit:Suit='S')=>move(g,seat,{command,selection,suit},rand)
 if(g.kind==='standard'){const m=cardBot({...g.round,random:rand},rand);return pick(m.command,m.selection,m.suit)??pick('draw')}
 if(g.kind==='joker')return pick('draw',[Math.floor(rand()*g.state.hands[jokerFrom(g.state,seat)]!.length)])
 if(g.kind==='gems')return pick('play',jewelBot(g.state,seat))
 const a=gostopBot(g.state);return pick(a.type,'card'in a?[a.card]:[])
}
// How long a pet looks at its cards. Long enough to see whose turn it is and to
// watch the last card land; the second half of a turn follows sooner.
export function petWait(g:PrivateGame){
 if(g.kind==='standard')return g.round.mode==='doubt'&&g.round.last?1800:g.round.mode==='hula'&&g.round.drawn?2000:2800
 if(g.kind==='gems')return g.state.back?1600:3000
 return g.kind==='hwatu'&&g.state.phase!=='play'?3000:4400
}
export function verdict(g:PrivateGame):Verdict|null{
 if(!overOf(g))return null
 const seats=seatsOf(g)
 if(g.kind==='joker')return {seats,winners:[jokerWinner(g.state)],loser:jokerLoser(g.state)}
 if(g.kind==='gems')return {seats,winners:g.wins}
 if(g.kind==='hwatu')return {seats,winners:g.state.winner===null?[]:[g.state.winner],...(g.state.times?{times:g.state.times}:{})}
 const r=g.round
 if(r.results)return {seats,winners:r.winners??[],house:r.results.map(t=>t.startsWith('승리')?1:t==='무승부'?0:-1)}
 return {seats,winners:r.winners??(r.winner===null?[]:[r.winner]),times:r.hands.map(()=>r.mult??1)}
}
export function privateView(g:PrivateGame,seat:number,stake=0){
 const end=verdict(g),shared={miles:end?settle(stake,end):null}
 if(g.kind==='standard'){
  const r=g.round
  // Never include stock, opponent cards, hidden doubt pile or random seed.
  return {kind:'standard' as const,...shared,mode:r.mode,hand:r.hands[seat]!.slice(),handCounts:r.hands.map(h=>h.length),stockCount:r.stock.length,
   turn:r.turn,finished:r.finished,winner:r.winner,winners:r.winners??[],note:r.note,suit:r.suit,penalty:r.penalty,drawn:r.drawn,declared:r.declared,
   way:r.way??1,mult:r.mult??1,raised:r.raised?.slice()??[],
   discardTop:r.mode==='one'||r.mode==='hula'?r.discard.at(-1):undefined,pileCount:r.pile.length,claim:r.claim,
   last:r.last?{seat:r.last.seat,claim:r.last.claim,count:r.last.cards.length}:undefined,melds:structuredClone(r.melds),
   dealer:r.mode==='blackjack'?(r.finished?r.dealer.slice():r.dealer.slice(0,1)):[],dealerCount:r.dealer.length,
   values:r.mode==='blackjack'&&r.finished?r.hands.map(blackjackValue):undefined,
   results:r.finished?r.results:undefined,...(r.finished?{revealedHands:structuredClone(r.hands)}:{})}
 }
 if(g.kind==='joker'){
  const finished=jokerOver(g.state),winner=jokerWinner(g.state)
  return {kind:'joker' as const,...shared,hand:g.state.hands[seat]!.slice(),handCounts:g.state.hands.map(h=>h.length),turn:g.turn,from:finished?-1:jokerFrom(g.state,g.turn),
   finished,winner:finished?winner:null,loser:jokerLoser(g.state),pairs:g.state.pairs.slice(),laid:g.state.laid?.slice(-14)??[],out:g.state.out?.slice()??[]}
 }
 // Chips and stalls lie face up; packs and cards kept unseen stay hidden.
 if(g.kind==='gems')return {kind:'gems' as const,...shared,gem:jewelView(g.state,seat),hand:[] as number[],handCounts:g.state.kept.map(k=>k.length),turn:g.turn,scores:g.state.wallets.map((_,i)=>jewelScore(g.state,i)),finished:g.wins.length>0,
  winner:g.wins.length===1?g.wins[0]!:null,winners:g.wins.slice()}
 return {kind:'hwatu' as const,...shared,...gostopView(g.state,seat),finished:g.state.phase==='ended',legal:gostopLegal(g.state,seat)}
}
