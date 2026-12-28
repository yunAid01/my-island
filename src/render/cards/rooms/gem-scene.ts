import {gemNames,gemCard,gemCost,gemLegal,type GemState} from '../../../world/cards/rules/fair-cards.ts'
import {loose,type Room} from '../table/card-layout.ts'
import {chipThick} from '../table/gem-chip.ts'
import type {TableCard,TableGem,TableModel} from '../table/card-table.ts'

const crafts=['햇살 세공소','바다 세공소','숲 세공소','별빛 세공소'] as const
const jobs=['수습','장인','명장'] as const
export const sum=(a:readonly number[])=>a.reduce((total,n)=>total+n,0)
export function gemTitle(id:number){const c=gemCard(id);return crafts[c.color]+' '+jobs[c.points-1]}
const amounts=(a:readonly number[])=>a.map((n,i)=>n?gemNames[i]+' '+n+'개':'').filter(Boolean).join(' ')
type Table=Omit<GemState,'deck'>
// What a stall still needs from me, after my permanent discounts.
export const gemShort=(g:Table,seat:number,id:number)=>gemCost(g,seat,id).map((n,i)=>Math.max(0,n-g.wallets[seat]![i]!))
// Everything in this game is public, so the whole table is face up: my things
// nearest to me, the bank and the market in the middle, friends' across.
export function gemScene(g:Table,seat:number,others:readonly number[],room:Room,play?:(move:number)=>void,tell:(text:string)=>void=()=>{}):Pick<TableModel,'cards'|'gems'>{
 const big=room.half>2,cards:TableCard[]=[],gems:TableGem[]=[]
 const can=(move:number)=>!!play&&gemLegal(g,seat,move)
 // Chips stand in neat columns; a tall one is split so it never topples.
 const heap=(key:string,color:number,n:number,x:number,z:number,size:number,act?:Partial<TableGem>)=>{
  const most=5,lines=Math.ceil(n/most),step=chipThick*size
  for(let i=0;i<n;i++){
   const col=Math.floor(i/most),level=i%most
   gems.push({key:key+color+'-'+i,color,x:x+(col-(lines-1)/2)*size*2.12,z,y:level*step,size,...(i===0?{...act,lines,tall:Math.min(n,most)*step}:{})})
  }
 }
 const step=big?1.02:.64
 g.bank.forEach((n,i)=>heap('bank',i,n,(i-1.5)*step,big?.42:.72,big?.135:.09,{badge:String(n),label:gemNames[i]+' 칩 가져오기, 창고 '+n+'개',mark:{cardMove:String(i)},...(can(i)?{pick:()=>play!(i)}:{})}))
 const size=big?1.12:1.02,wide=.62*size+(big?.09:.06)
 g.market.forEach((id,i)=>{
  if(id<0)return
  const c=gemCard(id),cost=gemCost(g,seat,id),short=gemShort(g,seat,id),move=i+4
  cards.push({key:'gem'+id,deck:'gem',face:String(id),glow:can(move),at:{x:big?(i-2)*wide:(i<3?i-1:i-3.5)*wide,z:big?-.4:i<3?-.9:.02,turn:loose('m'+id,.03),size,up:true},mark:{cardMove:String(move),affordable:String(gemLegal(g,seat,move))},
   label:gemTitle(id)+', '+c.points+'점, 상시 할인 1, 필요한 칩 '+(amounts(cost)||'없음')+(sum(short)?', '+amounts(short)+' 부족':', 구매 가능'),
   ...(play?{pick:()=>can(move)?play(move):tell(amounts(short)+' 더 모으면 살 수 있어요.')}:{})})
 })
 const shelf=(role:number,x:number,z:number,width:number,s:number,mine:boolean)=>{
  // Owned stalls lie grouped by colour: that is exactly the discount they give.
  const ids=g.owned[role]!.slice().sort((a,b)=>a%4-b%4||a-b),gap=Math.min(.34*s,(width-.62*s)/Math.max(1,ids.length-1))
  ids.forEach((id,i)=>cards.push({key:'gem'+id,deck:'gem',face:String(id),at:{x:x+(i-(ids.length-1)/2)*gap,z,y:i*.0105*s,size:s,up:true}}))
  const span=mine?big?.72:.52:Math.min(big?.3:.2,width/4.6)
  g.wallets[role]!.forEach((n,i)=>heap((mine?'me':'seat'+role+'-'),i,n,x+(i-1.5)*span,z+(mine?big?-.39:-.27:big?.42:.26),mine?big?.13:.095:Math.min(big?.1:.07,span*.42),
   mine?{badge:String(n),label:gemNames[i]+' 칩 1개 돌려놓기, 내 칩 '+n+'개',mark:{cardMove:String(i+9)},...(can(i+9)?{pick:()=>play!(i+9)}:{})}:undefined))
 }
 shelf(seat,0,big?1.2:1.32,room.half*1.7,big?.62:.4,true)
 const each=room.half*1.95/Math.max(1,others.length)
 others.forEach((role,i)=>shelf(role,(i-(others.length-1)/2)*Math.min(each,big?2.1:1.3),big?-1.42:-1.62,Math.min(each,big?2.1:1.3)*.86,big?others.length>2?.34:.42:.27,false))
 return {cards,gems}
}
