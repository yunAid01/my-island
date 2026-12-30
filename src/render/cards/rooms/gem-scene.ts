import {affordable,built,colours,jewelNames,lacking,moves,priceFor,stalls,sum,visitors,wild,type JewelState,type JewelView} from '../../../world/cards/rules/jewels.ts'
import {guestName,stallName} from '../art/gem-faces.ts'
import type {Deck} from '../art/card-atlas.ts'
import {loose,type Room} from '../table/card-layout.ts'
import {chipThick} from '../table/gem-chip.ts'
import type {TableCard,TableGem,TableModel,TableStack} from '../table/card-table.ts'

export const amounts=(a:readonly number[])=>a.map((n,i)=>n?jewelNames[i]+' '+n+'개':'').filter(Boolean).join(', ')
export const stallDeck=(id:number):Deck=>id<40?'gem':'gem2'
// Rules read a full state; a seat's view is one with the packs only counted.
export const asState=(v:JewelView)=>({...v,packs:v.packs.map(n=>Array<number>(n).fill(-1)),blind:[]}) as JewelState
export type GemTouch={picked:ReadonlySet<number>,live:boolean,chip(color:number):void,card(move:number):void,back(color:number):void}
// The middle belongs to everyone: three rows of stalls with their packs, the
// visitors and the bank. My things lie nearest to me, the others' across.
export function gemScene(v:JewelView,seat:number,others:readonly number[],room:Room,t:GemTouch):Pick<TableModel,'cards'|'gems'|'stacks'>{
 const big=room.half>2,g=asState(v),cards:TableCard[]=[],gems:TableGem[]=[],stacks:TableStack[]=[],returning=t.live&&v.back>0,open=t.live&&!v.back
 // Chips stand in neat columns; a tall one is split so it never topples.
 const heap=(key:string,color:number,n:number,x:number,z:number,size:number,act?:Partial<TableGem>,up=0)=>{
  const most=4,lines=Math.ceil(n/most),step=chipThick*size
  for(let i=0;i<n;i++){
   const col=Math.floor(i/most),level=i%most
   gems.push({key:key+color+'-'+i,color,x:x+(col-(lines-1)/2)*size*2.12,z,y:level*step+(i>=n-up?.16:0),size,...(i===0?{...act,lines,tall:Math.min(n,most)*step}:{})})
  }
 }
 const size=big?.72:.68,wide=big?.5:.5,tall=big?.655:.605,left=big?-1.42:-.62,top=big?-.98:-.82,pack=big?left-.52:left-.48
 const describe=(id:number)=>{const c=stalls[id]!,less=lacking(g,seat,id),short=Math.max(0,sum(less)-v.wallets[seat]![wild]!);return stallName(id)+', '+(c.points?c.points+'점, ':'')+jewelNames[c.color]+' 할인, 필요한 칩 '+(amounts(priceFor(g,seat,id))||'없음')+(short?', '+short+'개 모자라요':', 살 수 있어요')}
 // The card I am looking at comes up to my eyes.
 const near=(x:number,z:number)=>big?{x:x*.3-.2,z:.25,y:1.05,size:1,up:true}:{x:x*.2,z:.35,y:1.6,size:.95,up:true}
 const stall=(id:number,move:number,at:{x:number,z:number,size:number})=>{
  const up=t.picked.has(move)
  cards.push({key:'gem'+id,deck:stallDeck(id),face:String(id),glow:open&&affordable(g,seat,id),at:up?near(at.x,at.z):{...at,turn:loose('m'+id,.025),up:true},mark:{cardMove:String(move)},label:describe(id),pressed:up,...(open?{pick:()=>t.card(move)}:{})})
 }
 v.market.forEach((row,r)=>{
  // The dearest row lies furthest away, as at a real table.
  const z=top+(2-r)*tall
  stacks.push({key:'pack'+r,deck:r?'gem2':'gem',face:'b'+(r+1),count:v.packs[r]!,x:pack,z,size:big?size:.52,label:(r+1)+'단계 더미 '+v.packs[r]+'장, 안 보고 찜하기',mark:{cardMove:String(moves.keepPack(r))},glow:t.picked.has(moves.keepPack(r)),...(open&&v.packs[r]?{pick:()=>t.card(moves.keepPack(r))}:{})})
  row.forEach((id,i)=>{if(id>=0)stall(id,moves.buy(r,i),{x:left+i*wide,z,size})})
 })
 v.guests.forEach((id,i)=>{
  const wants=visitors[id]!.wants,n=v.guests.length,at=big?{x:.86+(i%3)*.48,z:-.98+Math.floor(i/3)*.55,size:.6}:{x:(i-(n-1)/2)*.33,z:-1.28,size:.38}
  cards.push({key:'guest'+id,deck:'gem',face:'v'+id,at:{...at,up:true},label:guestName(id)+', 3점, '+wants.map((k,c)=>k?jewelNames[c]+' 가게 '+k+'곳':'').filter(Boolean).join(', ')+'이 있으면 와요'})
 })
 v.bank.forEach((n,i)=>{
  const taking=t.picked.has(moves.pair(i))?2:t.picked.has(moves.take(i))?1:0,at=big?{x:.88+(i%3)*.5,z:.08+Math.floor(i/3)*.42}:{x:(i-2.5)*.42,z:.86}
  heap('bank',i,n,at.x,at.z,big?.1:.085,{badge:taking?'✓'+(taking>1?'2':''):String(n),label:jewelNames[i]+' 칩, 은행에 '+n+'개'+(taking?', '+taking+'개 골랐어요':''),mark:{chip:String(i)},...(open&&i!==wild&&(n>0)?{pick:()=>t.chip(i)}:{})},taking)
 })
 const shelf=(role:number,x:number,z:number,step:number,s:number,chip:number,mine:boolean)=>{
  // Stalls of one colour lie on one pile: its height is the discount.
  const have=built(g,role)
  for(let c=0;c<=colours;c++){
   const u=x+(c-2.5)*step,ids=v.owned[role]!.filter(id=>stalls[id]!.color===c)
   ids.forEach((id,i)=>cards.push({key:'gem'+id,deck:stallDeck(id),face:String(id),at:{x:u,z:z-i*.035*s,y:i*.0105*s,size:s,up:true},...(mine&&i===ids.length-1?{badge:'-'+have[c],label:jewelNames[c]+' 할인 '+have[c]}:{})}))
   heap(mine?'me':'seat'+role+'-',c,v.wallets[role]![c]!,u,z+(mine?big?.3:.23:s*.62),chip,mine?{badge:String(v.wallets[role]![c]),label:jewelNames[c]+' 내 칩 '+v.wallets[role]![c]+'개'+(returning?', 하나 돌려놓기':''),mark:{mychip:String(c)},...(returning?{pick:()=>t.back(c)}:{})}:undefined)
  }
  v.hosted[role]!.forEach((id,i)=>cards.push({key:'guest'+id,deck:'gem',face:'v'+id,at:{x:x+3*step+i*s*.2,z:z+.1*s,y:i*.0105*s,size:s*.9,up:true}}))
 }
 shelf(seat,big?-.72:-.36,big?.84:1.16,big?.44:.3,big?.46:.32,big?.09:.066,true)
 v.kept[seat]!.forEach((id,i)=>stall(id,moves.buyKept(i),{x:(big?1.06:.66)+i*(big?.42:.26),z:big?.98:1.24,size:big?.6:.4}))
 const zone=room.half*1.95/Math.max(1,others.length)
 others.forEach((role,i)=>{
  const x=(i-(others.length-1)/2)*zone,step=Math.min(zone/7.6,big?.24:.17),s=Math.min(step/.66,big?.34:.24),z=big?-1.58:-1.62
  shelf(role,x-step*.4,z,step,s,step*.36,false)
  v.kept[role]!.forEach((id,k)=>cards.push({key:id<0?'blind'+role+'-'+k:'gem'+id,deck:id<0?id===-1?'gem':'gem2':stallDeck(id),...(id<0?{face:'b'+-id}:{}),at:{x:x+step*3.3+k*s*.12,z:z+s*.62,y:k*.011,size:s*.8,up:id<0}}))
 })
 return {cards,gems,stacks}
}
