import {act,newRound,type Round,type CardMode,type Command,type Suit} from '../rules/standard-cards.ts'
import {jokerStart,jokerPlay,jokerWinner,type JokerState} from '../rules/fair-cards.ts'
import {startGostop,gostopView,gostopLegal,playGostop,type GostopState,type GostopAction} from '../rules/gostop.ts'

export const onlineModes=['one','hula','doubt','poker','blackjack','joker','matgo','gostop'] as const
export type OnlineMode=typeof onlineModes[number]
export const onlineNames:Record<OnlineMode,string>={one:'원카드',hula:'훌라',doubt:'다우트',poker:'포커',blackjack:'블랙잭',joker:'도둑잡기',matgo:'맞고',gostop:'고스톱'}
export const onlineSeats=(mode:OnlineMode)=>mode==='gostop'?3:2
const standard=(mode:OnlineMode):mode is CardMode=>mode!=='joker'&&mode!=='matgo'&&mode!=='gostop'
const validRole=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<4
const validMode=(v:unknown):v is OnlineMode=>onlineModes.includes(v as OnlineMode)
const validId=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9-]{16,64}$/.test(v)
const nat=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const commands=['play','draw','meld','discard','challenge','accept','swap','hit','stand','declare','match','go','stop'] as const
export type OnlineCommand={op:'read'}|{op:'create',mode:OnlineMode}|{op:'join',id:string}|{op:'leave',id:string}|{op:'start',id:string,rev:number}|{op:'move',id:string,rev:number,command:typeof commands[number],selection:number[],suit:Suit}
export function validCardRequest(v:unknown):v is OnlineCommand{
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const c=v as OnlineCommand,keys=Object.keys(c).length
 if(c.op==='read')return keys===1
 if(c.op==='create')return keys===2&&validMode(c.mode)
 if(!('id'in c)||!validId(c.id))return false
 if(c.op==='join'||c.op==='leave')return keys===2
 if(c.op==='start')return keys===3&&nat(c.rev)
 return c.op==='move'&&keys===6&&nat(c.rev)&&commands.includes(c.command)&&Array.isArray(c.selection)&&c.selection.length<=54&&c.selection.every(n=>nat(n)&&n<54)&&new Set(c.selection).size===c.selection.length&&['S','H','D','C'].includes(c.suit)
}
type StoredRound=Omit<Round,'random'>
type PrivateGame={kind:'standard',round:StoredRound}|{kind:'joker',state:JokerState,turn:number}|{kind:'hwatu',state:GostopState}
export type CardRoom={id:string,mode:OnlineMode,host:number,members:number[],rev:number,touched:number,game:PrivateGame|null}
const lifetime=30*60_000
export function cardRooms(v:unknown):v is CardRoom[]|undefined{
 if(v===undefined)return true
 if(!Array.isArray(v)||v.length>4)return false
 const members:number[]=[]
 for(const r of v){
  if(!r||!validId(r.id)||!validMode(r.mode)||!validRole(r.host)||!nat(r.rev)||!nat(r.touched)||!Array.isArray(r.members)||r.members.length<1||r.members.length>onlineSeats(r.mode)||r.members[0]!==r.host||!r.members.every(validRole)||new Set(r.members).size!==r.members.length)return false
  members.push(...r.members)
  if(r.game!==null){
   if(r.members.length!==onlineSeats(r.mode))return false
   if(standard(r.mode)){if(r.game?.kind!=='standard'||r.game.round?.mode!==r.mode||!Array.isArray(r.game.round.hands)||r.game.round.hands.length!==2)return false}
   else if(r.mode==='joker'){if(r.game?.kind!=='joker'||!Array.isArray(r.game.state?.hands)||r.game.state.hands.length!==2)return false}
   else if(r.game?.kind!=='hwatu'||!Array.isArray(r.game.state?.hands)||r.game.state.hands.length!==onlineSeats(r.mode))return false
  }
 }
 return new Set(members).size===members.length&&new Set(v.map(r=>r.id)).size===v.length
}
function active(rooms:CardRoom[],now:number){return rooms.filter(r=>now-r.touched<lifetime)}
function start(mode:OnlineMode,rand:()=>number):PrivateGame{
 if(mode==='joker')return {kind:'joker',state:jokerStart(rand),turn:0}
 if(mode==='matgo'||mode==='gostop')return {kind:'hwatu',state:startGostop(mode==='matgo'?2:3,rand)}
 const {random:_,...round}=newRound(mode,rand)
 return {kind:'standard',round}
}
function move(g:PrivateGame,seat:number,c:Extract<OnlineCommand,{op:'move'}>,rand:()=>number):PrivateGame|null{
 if(g.kind==='standard'){
  if(g.round.turn!==seat||g.round.finished||['match','go','stop'].includes(c.command))return null
  const round:Round={...structuredClone(g.round),random:rand}
  if(!act(round,c.command as Command,c.selection,c.suit))return null
  const {random:_,...stored}=round;return {kind:'standard',round:stored}
 }
 if(g.kind==='joker'){
  if(g.turn!==seat||jokerWinner(g.state)>=0||c.command!=='draw'||c.selection.length!==1)return null
  const state=structuredClone(g.state)
  return jokerPlay(state,seat,c.selection[0]!,rand)?{kind:'joker',state,turn:1-seat}:null
 }
 if(g.state.turn!==seat)return null
 const action:GostopAction|null=c.command==='play'||c.command==='match'?c.selection.length===1?{type:c.command,card:c.selection[0]!}:null:
  (c.command==='go'||c.command==='stop')&&c.selection.length===0?{type:c.command}:null
 const state=action?playGostop(g.state,seat,action):null
 return state?{kind:'hwatu',state}:null
}
function privateView(g:PrivateGame,seat:number){
 if(g.kind==='standard'){
  const r=g.round
  // Never include stock, opponent cards, hidden doubt pile or random seed.
  return {kind:'standard' as const,mode:r.mode,hand:r.hands[seat]!.slice(),handCounts:r.hands.map(h=>h.length),stockCount:r.stock.length,
   turn:r.turn,finished:r.finished,winner:r.winner,note:r.note,suit:r.suit,penalty:r.penalty,drawn:r.drawn,declared:r.declared,
   discardTop:r.mode==='one'||r.mode==='hula'?r.discard.at(-1):undefined,pileCount:r.pile.length,claim:r.claim,
   last:r.last?{claim:r.last.claim,count:r.last.cards.length}:undefined,melds:structuredClone(r.melds),
   dealer:r.mode==='blackjack'?(r.finished?r.dealer.slice():r.dealer.slice(0,1)):[],dealerCount:r.dealer.length,
   results:r.finished?r.results:undefined,...(r.finished?{revealedHands:structuredClone(r.hands)}:{})}
 }
 if(g.kind==='joker'){
  const winner=jokerWinner(g.state)
  return {kind:'joker' as const,hand:g.state.hands[seat]!.slice(),handCounts:g.state.hands.map(h=>h.length),turn:g.turn,finished:winner>=0,winner:winner>=0?winner:null,pairs:g.state.pairs.slice()}
 }
 return {kind:'hwatu' as const,...gostopView(g.state,seat),finished:g.state.phase==='ended',legal:gostopLegal(g.state,seat)}
}
const summary=(r:CardRoom)=>({id:r.id,mode:r.mode,host:r.host,members:r.members.slice(),rev:r.rev})
export function cardView(rooms:CardRoom[],role:number,now:number){
 const available=active(rooms,now),r=available.find(t=>t.members.includes(role))
 return {room:r?{...summary(r),seat:r.members.indexOf(role),game:r.game?privateView(r.game,r.members.indexOf(role)):null}:null,
  offers:r?[]:available.filter(t=>!t.game&&t.members.length<onlineSeats(t.mode)).map(summary)}
}
export type OnlineView=ReturnType<typeof cardView>
export function cardRequest(rooms:CardRoom[],role:number,c:OnlineCommand,now:number,id:()=>string,rand=Math.random){
 const list=active(rooms,now),own=list.find(r=>r.members.includes(role)),target='id'in c?list.find(r=>r.id===c.id):undefined
 const reply=(changed:boolean,error='')=>({changed,error,...cardView(rooms,role,now)})
 if(!validRole(role)||!validCardRequest(c))return reply(false,'잘못된 요청이에요.')
 if(c.op==='read')return reply(false)
 if(c.op==='create'){
  if(own)return reply(false,'이미 참가한 카드방이 있어요.')
  list.push({id:id(),host:role,members:[role],mode:c.mode,rev:0,touched:now,game:null})
 }else if(c.op==='join'){
  if(own||!target||target.game||target.members.length>=onlineSeats(target.mode))return reply(false,'참가할 수 없는 방이에요.')
  target.members.push(role);target.rev++;target.touched=now
 }else{
  if(!own||own!==target)return reply(false,'내 카드방이 아니에요.')
  if(c.op==='leave'){
   if(own.game||own.host===role)list.splice(list.indexOf(own),1)
   else{own.members=own.members.filter(m=>m!==role);own.rev++;own.touched=now}
  }else{
   if(c.rev!==own.rev)return reply(false,'다른 동작이 먼저 처리됐어요.')
   if(c.op==='start'){
    if(own.host!==role||own.game||own.members.length!==onlineSeats(own.mode))return reply(false,'친구가 모두 모이면 방장이 시작해요.')
    own.game=start(own.mode,rand)
   }else{
    if(!own.game)return reply(false,'아직 시작 전이에요.')
    const game=move(own.game,own.members.indexOf(role),c,rand)
    if(!game)return reply(false,'지금 할 수 없는 동작이에요.')
    own.game=game
   }
   own.rev++;own.touched=now
  }
 }
 rooms.splice(0,rooms.length,...list)
 return reply(true)
}
