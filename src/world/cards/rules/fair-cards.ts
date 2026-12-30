// Original, nonmonetary games. Gem actions are public and replayable;
// Joker deals are local only because the presence channel is public.
import {seatLimit} from '../../homes/house-lots.ts'
export const gemNames=['햇살','바다','숲','별빛'] as const
export const gemGoal=10
const zero=()=>[0,0,0,0]
const seats=(n:number)=>Array.from({length:n},zero)
const card=(id:number)=>{
 const color=id%4,level=Math.floor(id/4)%3
 const cost=zero();cost[(color+1)%4]=2+level;cost[(color+2)%4]=1+level
 if(level===2)cost[(color+3)%4]=1
 return {id,color,cost,points:1+level}
}
export const gemCard=card
export type GemState={bank:number[],wallets:number[][],workshops:number[][],owned:number[][],market:number[],next:number,deck?:number[]}
// A private room shuffles the stalls; the shared park table replays a fixed row.
export function gemStart(n=seatLimit(),rand?:()=>number):GemState{
 const deck=rand?shuffle(Array.from({length:36},(_,i)=>i),rand):undefined
 const each=rand?4+n*2:8
 return {bank:[each,each,each,each],wallets:seats(n),workshops:seats(n),owned:Array.from({length:n},()=>[]),market:deck?.slice(0,5)??[0,1,2,3,4],next:5,...(deck?{deck}:{})}
}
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
 g.market[slot]=g.next<36?g.deck?.[g.next]??g.next:-1;if(g.next<36)g.next++
 return points
}
// Aim for the stall closest to hand, gather for it and return what it does not need.
export function gemBot(g:GemState,role:number){
 const buy=[4,5,6,7,8].filter(i=>gemLegal(g,role,i)).sort((a,b)=>card(g.market[b-4]!).points-card(g.market[a-4]!).points)
 if(buy.length)return buy[0]!
 const wallet=g.wallets[role]!,short=(id:number)=>gemCost(g,role,id).map((n,i)=>Math.max(0,n-wallet[i]!)),sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
 const aim=g.market.filter(id=>id>=0).sort((a,b)=>sum(short(a))-card(a).points*.6-sum(short(b))+card(b).points*.6)[0]
 const need=aim===undefined?zero():short(aim),cost=aim===undefined?zero():gemCost(g,role,aim)
 const gather=[0,1,2,3].filter(i=>gemLegal(g,role,i)).sort((a,b)=>need[b]!-need[a]!||g.bank[b]!-g.bank[a]!)
 return gather[0]??[0,1,2,3].filter(i=>gemLegal(g,role,i+9)).sort((a,b)=>wallet[b]!-cost[b]!-wallet[a]!+cost[a]!).map(i=>i+9)[0]??-1
}
export const jokerCard=52
export const rank=(n:number)=>n===jokerCard?-1:n%13
export function shuffle(cards:number[],rand:()=>number){
 for(let i=cards.length-1;i>0;i--){const j=Math.min(i,Math.floor(rand()*(i+1)));[cards[i],cards[j]]=[cards[j]!,cards[i]!]}
 return cards
}
function discardPairs(cards:number[],laid?:number[]){
 const remaining:number[]=[]
 for(const c of cards){
  const r=rank(c),pair=remaining.findIndex(x=>r>=0&&rank(x)===r)
  if(pair>=0){const mate=remaining.splice(pair,1)[0]!;laid?.push(mate,c)}
  else remaining.push(c)
 }
 return remaining
}
export type JokerState={hands:number[][],last:number,pairs:number[],out?:number[],
 // Finished pairs, oldest first: they lie face up where everyone sees them.
 laid?:number[]}
// Two to five seats, one joker in 53 cards. Pairs go down at once; whoever is
// left holding the joker loses, so the order in which hands empty is kept.
export function jokerStart(rand:()=>number,seats=2):JokerState{
 const deck=shuffle(Array.from({length:53},(_,i)=>i),rand)
 const raw=Array.from({length:seats},(_,s)=>deck.filter((_,i)=>i%seats===s)),laid:number[]=[],hands=raw.map(h=>discardPairs(h,laid))
 return {hands,laid,last:-1,pairs:raw.map((h,i)=>(h.length-hands[i]!.length)/2),out:hands.flatMap((h,i)=>h.length?[]:[i])}
}
const holding=(j:JokerState,from:number)=>{
 for(let k=1;k<j.hands.length;k++){const i=(from+k)%j.hands.length;if(j.hands[i]!.length)return i}
 return -1
}
// I draw from the next friend who still has cards.
export const jokerFrom=(j:JokerState,role:number)=>holding(j,role)
export const jokerNext=(j:JokerState,role:number)=>holding(j,role)
export const jokerOver=(j:JokerState)=>j.hands.filter(h=>h.length).length<2
export const jokerLoser=(j:JokerState)=>jokerOver(j)?j.hands.findIndex(h=>h.length):-1
export function jokerLegal(j:JokerState,role:number,move:number){
 const from=jokerFrom(j,role)
 return Number.isInteger(move)&&move>=0&&from>=0&&move<j.hands[from]!.length&&j.hands[role]!.length>0
}
export function jokerPlay(j:JokerState,role:number,move:number,rand:()=>number){
 if(!jokerLegal(j,role,move))return false
 const from=jokerFrom(j,role),card=j.hands[from]!.splice(move,1)[0]!,n=j.hands[role]!.length
 j.last=card
 j.hands[role]=shuffle(discardPairs([...j.hands[role]!,card],j.laid),rand)
 j.pairs[role]!+=(n+1-j.hands[role]!.length)/2
 const out=j.out??=[];for(const i of [from,role])if(!j.hands[i]!.length&&!out.includes(i))out.push(i)
 return true
}
// The first to run out; with two seats that is simply the winner.
export function jokerWinner(j:JokerState){return j.hands.length>2?jokerOver(j)?j.out?.[0]??-1:-1:j.hands.findIndex(h=>h.length===0)}
export function cardLabel(n:number){
 if(n===jokerCard)return '🃏 조커'
 const suit=['♠','♥','♣','♦'][Math.floor(n/13)]!,r=rank(n)
 return suit+(['A','2','3','4','5','6','7','8','9','10','J','Q','K'][r]??'?')
}
