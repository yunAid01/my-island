// Original, nonmonetary games. Gem actions are public and replayable;
// Joker deals are local only because the presence channel is public.
import {perSeat} from '../../house-lots.ts'
export const gemNames=['햇살','바다','숲','별빛'] as const
export const gemGoal=10
const zero=()=>[0,0,0,0]
const seats=()=>perSeat(0).map(zero)
const card=(id:number)=>{
 const color=id%4,level=Math.floor(id/4)%3
 const cost=zero();cost[(color+1)%4]=2+level;cost[(color+2)%4]=1+level
 if(level===2)cost[(color+3)%4]=1
 return {id,color,cost,points:1+level}
}
export const gemCard=card
export type GemState={bank:number[],wallets:number[][],workshops:number[][],owned:number[][],market:number[],next:number}
export function gemStart():GemState{return {bank:[8,8,8,8],wallets:seats(),workshops:seats(),owned:perSeat(0).map(()=>[]),market:[0,1,2,3,4],next:5}}
export function gemCost(g:GemState,role:number,id:number){
 return card(id).cost.map((m,i)=>Math.max(0,m-g.workshops[role]![i]!))
}
export function gemLegal(g:GemState,role:number,move:number){
 if(!Number.isInteger(move)||move<0||move>12)return false
 if(move<4)return g.bank[move]!>0&&g.wallets[role]!.reduce((a,b)=>a+b,0)<10
 if(move>=9)return g.wallets[role]![move-9]!>0
 const id=g.market[move-4]
 return id!==undefined&&id>=0&&gemCost(g,role,id).every((m,i)=>m<=g.wallets[role]![i]!)
}
// Gather up to two stones of one color or buy one stall. Permanent color
// discounts improve later purchases; winning points are separate from miles.
export function gemPlay(g:GemState,role:number,move:number){
 if(!gemLegal(g,role,move))return undefined
 if(move<4){
  const n=Math.min(2,g.bank[move]!,10-g.wallets[role]!.reduce((a,b)=>a+b,0))
  g.bank[move]!-=n;g.wallets[role]![move]!+=n
  return 0
 }
 if(move>=9){g.wallets[role]![move-9]!--;g.bank[move-9]!++;return 0}
 const slot=move-4,id=g.market[slot]!,{color,points}=card(id)
 gemCost(g,role,id).forEach((n,i)=>{g.wallets[role]![i]!-=n;g.bank[i]!+=n})
 g.workshops[role]![color]!++
 g.owned[role]!.push(id)
 g.market[slot]=g.next<36?g.next++:-1
 return points
}
export function gemBot(g:GemState,role:number){
 const buy=[4,5,6,7,8].filter(i=>gemLegal(g,role,i)).sort((a,b)=>card(g.market[b-4]!).points-card(g.market[a-4]!).points)
 if(buy.length)return buy[0]!
 const pick=[0,1,2,3].filter(i=>gemLegal(g,role,i))
 const need=(i:number)=>Math.max(...g.market.filter(id=>id>=0).map(id=>Math.max(0,gemCost(g,role,id)[i]!-g.wallets[role]![i]!)),0)
 return pick.sort((a,b)=>need(b)-need(a)||g.bank[b]!-g.bank[a]!)[0]??[9,10,11,12].filter(i=>gemLegal(g,role,i)).sort((a,b)=>need(a-9)-need(b-9))[0]??-1
}
export const jokerCard=52
export const rank=(n:number)=>n===jokerCard?-1:n%13
export function shuffle(cards:number[],rand:()=>number){
 for(let i=cards.length-1;i>0;i--){const j=Math.min(i,Math.floor(rand()*(i+1)));[cards[i],cards[j]]=[cards[j]!,cards[i]!]}
 return cards
}
function discardPairs(cards:number[]){
 const remaining:number[]=[]
 for(const c of cards){
  const r=rank(c),pair=remaining.findIndex(x=>r>=0&&rank(x)===r)
  if(pair>=0)remaining.splice(pair,1)
  else remaining.push(c)
 }
 return remaining
}
export type JokerState={hands:number[][],last:number,pairs:number[]}
export function jokerStart(rand:()=>number):JokerState{
 const deck=shuffle(Array.from({length:53},(_,i)=>i),rand)
 const raw=[deck.filter((_,i)=>i%2===0),deck.filter((_,i)=>i%2!==0)]
 const hands=raw.map(h=>discardPairs(h))
 return {hands,last:-1,pairs:raw.map((h,i)=>(h.length-hands[i]!.length)/2)}
}
export function jokerLegal(j:JokerState,role:number,move:number){
 return Number.isInteger(move)&&move>=0&&move<j.hands[1-role]!.length&&j.hands[role]!.length>0
}
export function jokerPlay(j:JokerState,role:number,move:number,rand:()=>number){
 if(!jokerLegal(j,role,move))return false
 const card=j.hands[1-role]!.splice(move,1)[0]!,n=j.hands[role]!.length
 j.last=card
 j.hands[role]=shuffle(discardPairs([...j.hands[role]!,card]),rand)
 j.pairs[role]!+=(n+1-j.hands[role]!.length)/2
 return true
}
export function jokerWinner(j:JokerState){return j.hands.findIndex(h=>h.length===0)}
export function cardLabel(n:number){
 if(n===jokerCard)return '🃏 조커'
 const suit=['♠','♥','♣','♦'][Math.floor(n/13)]!,r=rank(n)
 return suit+(['A','2','3','4','5','6','7','8','9','10','J','Q','K'][r]??'?')
}
