import type {Card,CardMode} from '../../../world/cards/rules/standard-cards.ts'
import {hwatu} from '../../../world/cards/rules/hwatu.ts'
import {jokerCard} from '../../../world/cards/rules/fair-cards.ts'
import {seenOrder} from '../../../world/cards/deck/card-gesture.ts'
import {faceId} from '../art/card-atlas.ts'
import {around,loose,spread,type Room,type Spot} from './card-layout.ts'
import type {TableCard,TableModel,TableStack} from './card-table.ts'

// Turns what one seat is allowed to know into cards on the shared table.
// Nothing here receives a hidden face, so nothing here can show one.
export type HandActs={picked:ReadonlySet<number>,pick?:(index:number)=>void,toss?:(index:number)=>void,order?:readonly number[],mark?:(index:number)=>Record<string,string>,
 // Places in my hand that may be played now; the rest step back while any may.
 open?:ReadonlySet<number>}
export type Scene=Pick<TableModel,'cards'|'from'>&{stacks:TableStack[]}
export const suitRank=(face:string)=>'SHDCJ'.indexOf(face[0]!)*20+Number(face.slice(1))
export const rankSuit=(face:string)=>Number(face.slice(1))*8+'SHDCJ'.indexOf(face[0]!)
const wide=(r:Room)=>r.half>2

function fans(counts:readonly number[],seats:readonly number[],deck:TableCard['deck'],orders:(readonly number[]|undefined)[]=[],from=-1,pick?:(seat:number,index:number)=>void):TableCard[]{
 return seats.flatMap((seat,i)=>seenOrder(counts[seat]??0,orders[i]?{order:[...orders[i]!]}:undefined).map((index,slot,all)=>({
  key:'fan'+seat+'-'+index,deck,at:{seat:i,slot,of:all.length},
  ...(pick&&seat===from?{glow:true,pick:()=>pick(seat,index),label:'뒤집힌 카드 '+(slot+1),mark:{index:String(index),take:''}}:{})
 })))
}
export type StandardView={mode:CardMode,hand:readonly (Card|undefined)[],handCounts:readonly number[],stockCount:number,
 discardTop?:Card,pileCount:number,melds:readonly (readonly (readonly Card[])[])[],dealer:readonly Card[],dealerCount:number,
 finished:boolean,revealedHands?:readonly (readonly Card[])[]}
export function standardScene(v:StandardView,seat:number,others:readonly number[],room:Room,acts:HandActs&{label:(c:Card)=>string,draw?:()=>void,drawHint?:boolean,top?:()=>void,trail?:readonly string[]}):Scene{
 const big=wide(room),cards:TableCard[]=[],stacks:TableStack[]=[]
 v.hand.forEach((c,i)=>{
  const at=acts.order?.indexOf(i)??-1
  cards.push({key:c?faceId(c):'mine'+i,deck:'boksul',...(c?{face:faceId(c)}:{}),at:{hand:true},label:c?acts.label(c):'가려진 내 카드',
   pressed:acts.picked.has(i),glow:!!acts.open?.has(i),dim:!!acts.open&&!acts.open.has(i)&&!acts.picked.has(i),mark:{index:String(i),...acts.mark?.(i)},...(at>=0&&acts.picked.size>1?{badge:String(at+1)}:{}),
   ...(acts.pick&&c?{pick:()=>acts.pick!(i)}:{}),...(acts.toss&&c?{toss:()=>acts.toss!(i)}:{})})
 })
 const shownHands=v.finished&&v.revealedHands
 if(!shownHands)cards.push(...fans(v.handCounts,others,'boksul'))
 else others.forEach((s,i)=>{
  const h=v.revealedHands![s]!,n=others.length,each=Math.min(big?2.3:1.3,room.half*1.95/n)
  spread(h.length,(i-(n-1)/2)*each,-1.06,Math.min(big?.6:.46,each*.42),.5,each*.62).forEach((at,j)=>cards.push({key:faceId(h[j]!),deck:'boksul',face:faceId(h[j]!),at}))
 })
 const deckAt=v.mode==='blackjack'||v.mode==='poker'?{x:v.finished||v.mode==='blackjack'?big?1.75:1:0,z:-.1}:{x:big?-.52:-.42,z:-.3}
 stacks.push({key:'stock',deck:'boksul',count:v.stockCount,...deckAt,size:big?.78:.66,label:'한 장 뽑기 · 덱 '+v.stockCount+'장',mark:{stock:''},glow:!!acts.drawHint&&!!acts.draw,...(acts.draw?{pick:acts.draw}:{})})
 if(v.discardTop){
  const top=faceId(v.discardTop),trail=[...(acts.trail??[]).filter(f=>f!==top&&!v.hand.some(c=>c&&faceId(c)===f)).slice(-7),top]
  trail.forEach((face,i)=>cards.push({key:face,deck:'boksul',face,...(i===trail.length-1&&acts.top?{glow:true,pick:acts.top,label:'버린 카드 자리에 내기',mark:{top:''}}:{}),
   ...(i===trail.length-1?{top:true}:{}),at:{x:(big?.52:.42)+loose(face,big?.13:.09),z:-.3+loose('z'+face,.1),turn:loose('t'+face,.5),y:i*.011,size:big?.78:.66,up:true}}))
 }
 for(let i=0;i<Math.min(v.pileCount,16);i++)cards.push({key:'pile'+i,deck:'boksul',...(i===Math.min(v.pileCount,16)-1?{top:true}:{}),at:{x:(big?.55:.42)+loose('p'+i,.2),z:-.28+loose('q'+i,.15),turn:loose('r'+i,1.3),y:i*.011,size:big?.7:.6}})
 v.melds.forEach((sets,s)=>{
  if(!sets.length)return
  // My sets lie before me, a friend's in front of that friend.
  const mine=s===seat,n=others.length,zone=mine?room.half*1.9:room.half*1.95/n,middle=mine?0:(others.indexOf(s)-(n-1)/2)*zone
  const size=mine?big?.46:.36:Math.min(big?.46:.36,n>2?big?.36:.27:1),each=zone/Math.max(sets.length,mine?2:1)
  sets.forEach((set,i)=>spread(set.length,middle+(i-(sets.length-1)/2)*each,mine?.5:-1.04,size,.42,each*.5).forEach((at,j)=>{const face=faceId(set[j]!);cards.push({key:face,deck:'boksul',face,at})}))
 })
 if(v.mode==='blackjack')spread(Math.max(v.dealerCount,v.dealer.length),0,-.22,big?.66:.5,.62,big?1.6:.95).forEach((at,i)=>{
  const c=v.dealer[i];cards.push(c?{key:'d'+i,deck:'boksul',face:faceId(c),at}:{key:'d'+i,deck:'boksul',at:{...at,up:false}})
 })
 return {cards,stacks,...(big?{low:true}:{})}
}

export const jokerFace=(n:number)=>n===jokerCard?'J14':(['S','H','C','D'] as const)[Math.floor(n/13)]!+(n%13+1)
export function jokerScene(v:{hand:readonly number[],hidden?:boolean,handCounts:readonly number[],pairs:readonly number[],laid?:readonly number[]},seat:number,others:readonly number[],room:Room,o:{label:(n:number)=>string,picked:ReadonlySet<number>,tease?:(index:number)=>void,take?:(index:number)=>void,orders?:(readonly number[]|undefined)[],from?:number}):Scene{
 const big=wide(room)
 const cards:TableCard[]=v.hand.map((n,i)=>({key:v.hidden?'mine'+i:jokerFace(n),deck:'boksul',...(v.hidden?{}:{face:jokerFace(n)}),at:{hand:true},label:v.hidden?'가려진 내 카드':o.label(n),
  pressed:o.picked.has(i),mark:{index:String(i)},...(o.tease&&!v.hidden?{pick:()=>o.tease!(i)}:{})}))
 cards.push(...fans(v.handCounts,others,'boksul',o.orders,o.from,o.take?(_,i)=>o.take!(i):undefined))
 // Finished pairs are thrown face up onto one untidy pile in the middle. The
 // card itself decides how it lands, so every screen shows the same mess.
 const laid=v.laid??[],size=big?.72:.58
 laid.forEach((n,i)=>{const face=jokerFace(n),top=i===laid.length-1;cards.push({key:face,deck:'boksul',face,...(top?{top}:{}),at:{x:loose('x'+face,big?.24:.17),z:-.2+loose('z'+face,.13),turn:loose('t'+face,.55),y:.02+i*.011,size,up:true}})})
 const stacks:TableStack[]=[{key:'pairs',deck:'boksul',count:laid.length?0:v.pairs.reduce((a,b)=>a+b*2,0),x:0,z:-.2,size:big?.62:.5}]
 return {cards,stacks}
}

export type FlowerView={hand:readonly number[],hidden?:boolean,handCounts:readonly number[],stockCount:number,table:readonly number[],captured:readonly (readonly number[])[],pending:{card:number}|null,phase:string}
const group=['bright','animal','ribbon','plain'] as const
export function flowerScene(v:FlowerView,seat:number,others:readonly number[],room:Room,o:{label:(id:number)=>string,legal:readonly number[],
 // The card I lifted, and what a tap on a hand card, floor card or the pack does.
 held?:number,play?:(id:number)=>void,toss?:(id:number)=>void,match?:(id:number)=>void,drop?:()=>void}):Scene{
 const big=wide(room),cards:TableCard[]=[],month=(id:number)=>hwatu[id]!.month
 v.hand.forEach((id,i)=>{
  const fits=v.table.some(t=>month(t)===month(id))
  cards.push({key:v.hidden?'mine'+i:'h'+id,deck:'hwatu',...(v.hidden?{}:{face:String(id)}),at:{hand:true},label:v.hidden?'가려진 내 화투':o.label(id),mark:{flower:String(id),play:''},pressed:o.held===id,
   glow:!v.hidden&&!!o.play&&fits,...(o.play&&!v.hidden?{pick:()=>o.play!(id),toss:()=>(o.toss??o.play)!(id)}:{})})
 })
 cards.push(...fans(v.handCounts,others,'hwatu'))
 // Same months lie together around the pack, as people sort the floor.
 const floor=[...v.table].sort((a,b)=>month(a)-month(b)||a-b)
 around(floor.length,room,{z:big?-.5:-.36,size:big?.55:.44}).forEach((at,i)=>{
  const id=floor[i]!,open=o.legal.includes(id)&&!!o.match
  cards.push({key:'h'+id,deck:'hwatu',face:String(id),at:{...at,turn:loose('f'+id,.12)},label:o.label(id),mark:{flower:String(id),match:''},glow:open,...(open?{pick:()=>o.match!(id)}:{})})
 })
 if(v.pending)cards.push({key:'h'+v.pending.card,deck:'hwatu',face:String(v.pending.card),at:{x:0,z:big?-.48:-.3,y:.34,size:big?.8:.6,up:true}})
 const stacks:TableStack[]=[{key:'stock',deck:'hwatu',count:v.stockCount,x:0,z:big?-.5:-.36,size:big?.6:.48,label:'가운데 더미 '+v.stockCount+'장',mark:{stock:''},glow:!!o.drop,...(o.drop?{pick:o.drop}:{})}]
 const won=(ids:readonly number[],x:number,z:number,width:number,s:number)=>{
  const sets=group.map(k=>ids.filter(id=>hwatu[id]!.kind===k)).filter(l=>l.length),gap=.1*s,total=ids.length,step=Math.min(.27*s,(width-sets.length*(.62*s+gap))/Math.max(1,total))
  const length=sets.reduce((n,l)=>n+(l.length-1)*step+.62*s+gap,-gap);let at=x-length/2+.31*s
  for(const l of sets){l.forEach((id,i)=>cards.push({key:'h'+id,deck:'hwatu',face:String(id),at:{x:at+i*step,z,y:i*.0095*s,size:s,up:true} satisfies Spot}));at+=(l.length-1)*step+.62*s+gap}
 }
 won(v.captured[seat]??[],0,big?.21:.42,room.half*1.9,big?.42:.34)
 others.forEach((s,i)=>won(v.captured[s]??[],(i-(others.length-1)/2)*(big?2.25:1.3),big?-1.24:-1.16,room.half*1.86/others.length,big?.42:.29))
 return {cards,stacks}
}
