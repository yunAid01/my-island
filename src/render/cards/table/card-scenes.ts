import type {Card,CardMode} from '../../../world/cards/rules/standard-cards.ts'
import {hwatu} from '../../../world/cards/rules/gostop.ts'
import {jokerCard} from '../../../world/cards/rules/fair-cards.ts'
import {seenOrder} from '../../../world/cards/deck/card-gesture.ts'
import {faceId} from '../art/card-atlas.ts'
import {loose,rows,spread,type Room,type Spot} from './card-layout.ts'
import type {TableCard,TableModel,TableStack} from './card-table.ts'

// Turns what one seat is allowed to know into cards on the shared table.
// Nothing here receives a hidden face, so nothing here can show one.
export type HandActs={picked:ReadonlySet<number>,pick?:(index:number)=>void,toss?:(index:number)=>void,order?:readonly number[],mark?:(index:number)=>Record<string,string>}
export type Scene=Pick<TableModel,'cards'|'from'>&{stacks:TableStack[]}
export const suitRank=(face:string)=>'SHDCJ'.indexOf(face[0]!)*20+Number(face.slice(1))
export const rankSuit=(face:string)=>Number(face.slice(1))*8+'SHDCJ'.indexOf(face[0]!)
const wide=(r:Room)=>r.half>2

function fans(counts:readonly number[],seats:readonly number[],deck:TableCard['deck'],orders:(readonly number[]|undefined)[]=[],pick?:(seat:number,index:number)=>void):TableCard[]{
 return seats.flatMap((seat,i)=>seenOrder(counts[seat]??0,orders[i]?{order:[...orders[i]!]}:undefined).map((index,slot,all)=>({
  key:'fan'+seat+'-'+index,deck,at:{seat:i,slot,of:all.length},
  ...(pick?{pick:()=>pick(seat,index),label:'뒤집힌 카드 '+(slot+1),mark:{index:String(index),take:''}}:{})
 })))
}
export type StandardView={mode:CardMode,hand:readonly (Card|undefined)[],handCounts:readonly number[],stockCount:number,
 discardTop?:Card,pileCount:number,melds:readonly (readonly (readonly Card[])[])[],dealer:readonly Card[],dealerCount:number,
 finished:boolean,revealedHands?:readonly (readonly Card[])[]}
export function standardScene(v:StandardView,seat:number,others:readonly number[],room:Room,acts:HandActs&{label:(c:Card)=>string,draw?:()=>void,trail?:readonly string[]}):Scene{
 const big=wide(room),cards:TableCard[]=[],stacks:TableStack[]=[]
 v.hand.forEach((c,i)=>{
  const at=acts.order?.indexOf(i)??-1
  cards.push({key:c?faceId(c):'mine'+i,deck:'boksul',...(c?{face:faceId(c)}:{}),at:{hand:true},label:c?acts.label(c):'가려진 내 카드',
   pressed:acts.picked.has(i),mark:{index:String(i),...acts.mark?.(i)},...(at>=0&&acts.picked.size>1?{badge:String(at+1)}:{}),
   ...(acts.pick&&c?{pick:()=>acts.pick!(i)}:{}),...(acts.toss&&c?{toss:()=>acts.toss!(i)}:{})})
 })
 const shownHands=v.finished&&v.revealedHands
 if(!shownHands)cards.push(...fans(v.handCounts,others,'boksul'))
 else others.forEach((s,i)=>{
  const h=v.revealedHands![s]!,x=(i-(others.length-1)/2)*(big?2.3:1.3)+(v.mode==='blackjack'?(big?-1.15:-.62):0)
  spread(h.length,x,-1.02,big?.6:.46,.5,big?2.1:1.15).forEach((at,j)=>cards.push({key:faceId(h[j]!),deck:'boksul',face:faceId(h[j]!),at}))
 })
 const deckAt=v.mode==='blackjack'?{x:big?1.75:1,z:-.1}:v.mode==='poker'?{x:v.finished?big?1.75:1:0,z:-.1}:{x:big?-.52:-.42,z:-.3}
 stacks.push({key:'stock',deck:'boksul',count:v.stockCount,...deckAt,size:big?.78:.66,label:'한 장 뽑기 · 덱 '+v.stockCount+'장',mark:{stock:''},...(acts.draw?{pick:acts.draw}:{})})
 if(v.discardTop){
  const top=faceId(v.discardTop),trail=[...(acts.trail??[]).filter(f=>f!==top&&!v.hand.some(c=>c&&faceId(c)===f)).slice(-7),top]
  trail.forEach((face,i)=>cards.push({key:face,deck:'boksul',face,glow:i===trail.length-1&&!v.finished&&v.mode==='one',
   at:{x:(big?.48:.4)+loose(face,.06),z:-.3+loose('z'+face,.05),turn:loose('t'+face,.3),y:i*.011,size:big?.78:.66,up:true}}))
 }
 for(let i=0;i<Math.min(v.pileCount,16);i++)cards.push({key:'pile'+i,deck:'boksul',at:{x:(big?.55:.42)+loose('p'+i,.16),z:-.28+loose('q'+i,.13),turn:loose('r'+i,1.3),y:i*.011,size:big?.7:.6}})
 v.melds.forEach((sets,s)=>{
  if(!sets.length)return
  const mine=s===seat,size=big?.46:.36,each=(room.half*1.9)/Math.max(sets.length,2)
  sets.forEach((set,i)=>spread(set.length,(i-(sets.length-1)/2)*each,mine?.5:-1.04,size,.42,each*.62).forEach((at,j)=>{const face=faceId(set[j]!);cards.push({key:face,deck:'boksul',face,at})}))
 })
 if(v.mode==='blackjack'){
  const n=Math.max(v.dealerCount,v.dealer.length),x=big?1.15:shownHands?.68:.5
  spread(n,x,shownHands?-1.02:-.95,big?.62:.46,.62,big?1.5:.8).forEach((at,i)=>{const c=v.dealer[i];cards.push(c?{key:'d'+i,deck:'boksul',face:faceId(c),at}:{key:'d'+i,deck:'boksul',at:{...at,up:false}})})
 }
 return {cards,stacks}
}

export const jokerFace=(n:number)=>n===jokerCard?'J14':(['S','H','C','D'] as const)[Math.floor(n/13)]!+(n%13+1)
export function jokerScene(v:{hand:readonly number[],hidden?:boolean,handCounts:readonly number[],pairs:readonly number[]},seat:number,others:readonly number[],room:Room,o:{label:(n:number)=>string,picked:ReadonlySet<number>,tease?:(index:number)=>void,take?:(index:number)=>void,orders?:(readonly number[]|undefined)[]}):Scene{
 const big=wide(room)
 const cards:TableCard[]=v.hand.map((n,i)=>({key:v.hidden?'mine'+i:jokerFace(n),deck:'boksul',...(v.hidden?{}:{face:jokerFace(n)}),at:{hand:true},label:v.hidden?'가려진 내 카드':o.label(n),
  pressed:o.picked.has(i),mark:{index:String(i)},...(o.tease&&!v.hidden?{pick:()=>o.tease!(i)}:{})}))
 cards.push(...fans(v.handCounts,others,'boksul',o.orders,o.take?(_,i)=>o.take!(i):undefined))
 const stacks:TableStack[]=[seat,...others].map((s,i)=>({key:'pairs'+s,deck:'boksul',count:(v.pairs[s]??0)*2,x:i?(big?-1.5:-.85):(big?1.5:.85),z:i?-.62:-.05,size:big?.6:.48}))
 return {cards,stacks}
}

export type FlowerView={hand:readonly number[],hidden?:boolean,handCounts:readonly number[],stockCount:number,table:readonly number[],captured:readonly (readonly number[])[],pending:{card:number}|null,phase:string}
const group=['bright','animal','ribbon','plain'] as const
export function flowerScene(v:FlowerView,seat:number,others:readonly number[],room:Room,o:{label:(id:number)=>string,legal:readonly number[],play?:(id:number)=>void,match?:(id:number)=>void}):Scene{
 const big=wide(room),cards:TableCard[]=[],choosing=v.phase==='match'
 v.hand.forEach((id,i)=>{
  const fits=v.table.some(t=>hwatu[t]!.month===hwatu[id]!.month)
  cards.push({key:v.hidden?'mine'+i:'h'+id,deck:'hwatu',...(v.hidden?{}:{face:String(id)}),at:{hand:true},label:v.hidden?'가려진 내 화투':o.label(id),mark:{flower:String(id),play:''},
   glow:!v.hidden&&!!o.play&&fits,...(o.play&&!v.hidden?{pick:()=>o.play!(id),toss:()=>o.play!(id)}:{})})
 })
 cards.push(...fans(v.handCounts,others,'hwatu'))
 // Same months lie together, as people sort the floor while they play.
 const floor=[...v.table].sort((a,b)=>hwatu[a]!.month-hwatu[b]!.month||a-b),size=floor.length>(big?14:10)?(big?.5:.36):(big?.6:.42)
 rows(floor.length,room,{z:-.33,size,width:room.half*2-(big?1.3:.68),gap:.05}).forEach((at,i)=>{
  const id=floor[i]!,open=choosing&&o.legal.includes(id)&&!!o.match
  cards.push({key:'h'+id,deck:'hwatu',face:String(id),at:{...at,x:at.x+(big?.5:.28),turn:loose('f'+id,.07)},label:o.label(id),mark:{flower:String(id),match:''},glow:open,...(open?{pick:()=>o.match!(id)}:{})})
 })
 const deckX=-room.half+(big?.62:.34)
 if(v.pending)cards.push({key:'h'+v.pending.card,deck:'hwatu',face:String(v.pending.card),glow:true,at:{x:deckX,z:big?.45:.4,y:.12,size:big?.7:.52,up:true}})
 const stacks:TableStack[]=[{key:'stock',deck:'hwatu',count:v.stockCount,x:deckX,z:-.33,size:big?.62:.46}]
 const won=(ids:readonly number[],x:number,z:number,width:number,s:number)=>{
  const sets=group.map(k=>ids.filter(id=>hwatu[id]!.kind===k)).filter(l=>l.length),gap=.1*s,total=ids.length,step=Math.min(.27*s,(width-sets.length*(.62*s+gap))/Math.max(1,total))
  const length=sets.reduce((n,l)=>n+(l.length-1)*step+.62*s+gap,-gap);let at=x-length/2+.31*s
  for(const l of sets){l.forEach((id,i)=>cards.push({key:'h'+id,deck:'hwatu',face:String(id),at:{x:at+i*step,z,y:i*.0095*s,size:s,up:true} satisfies Spot}));at+=(l.length-1)*step+.62*s+gap}
 }
 won(v.captured[seat]??[],0,big?.56:.5,room.half*1.9,big?.46:.36)
 others.forEach((s,i)=>won(v.captured[s]??[],(i-(others.length-1)/2)*(big?2.25:1.3),-1.16,room.half*1.86/others.length,big?.42:.29))
 return {cards,stacks}
}
