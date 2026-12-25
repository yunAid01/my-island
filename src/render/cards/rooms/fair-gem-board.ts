import type {TableView} from '../../../world/fair-table.ts'
import {gemNames,gemCard,gemCost,gemLegal} from '../../../world/cards/rules/fair-cards.ts'
import {loose,type Room} from '../table/card-layout.ts'
import type {TableCard,TableGem,TableModel} from '../table/card-table.ts'

const crafts=['금세공','조개세공','정원세공','별빛세공'] as const
const jobs=['수습','장인','명장'] as const
export const sum=(a:readonly number[])=>a.reduce((total,n)=>total+n,0)
export function gemTitle(id:number){const c=gemCard(id);return '복슬이 '+crafts[c.color]+' '+jobs[c.points-1]}
const amounts=(a:readonly number[])=>a.map((n,i)=>n?gemNames[i]+' '+n+'개':'').filter(Boolean).join(' ')
// What a stall still needs from me, after my permanent discounts.
export function gemShort(v:TableView,seat:number,id:number){
 const g=v.board!.gem!;return gemCost(g,seat,id).map((n,i)=>Math.max(0,n-g.wallets[seat]![i]!))
}
// Everything in this game is public, so the whole table is face up: my things
// nearest to me, the bank and the market in the middle, friends' across.
export function gemScene(v:TableView,seat:number,others:readonly number[],room:Room,play?:(move:number)=>void,tell:(text:string)=>void=()=>{}):Pick<TableModel,'cards'|'gems'>{
 const b=v.board!,g=b.gem!,big=room.half>2,cards:TableCard[]=[],gems:TableGem[]=[]
 const can=(move:number)=>!!play&&gemLegal(g,seat,move)
 const heap=(key:string,color:number,n:number,x:number,z:number,size:number,act?:Partial<TableGem>)=>{
  for(let i=0;i<Math.max(n,act?1:0);i++){
   if(!n)break
   // One in the middle, five around it, the rest resting on top of them.
   const low=i<6,r=!i?0:low?1.95:1.05,a=low?i*Math.PI*.4+color:i*Math.PI/2+color
   gems.push({key:key+color+'-'+i,color,x:x+r*size*Math.cos(a),z:z+r*size*Math.sin(a),y:low?0:size*1.15,size,...(i?{}:act)})
  }
 }
 const step=big?.86:.54
 g.bank.forEach((n,i)=>heap('bank',i,n,(i-1.5)*step,big?.36:.8,big?.105:.075,{badge:String(n),label:gemNames[i]+' 보석 모으기, 창고 '+n+'개',mark:{cardMove:String(i)},...(can(i)?{pick:()=>play!(i)}:{})}))
 const size=big?1.08:1.02,wide=.62*size+(big?.08:.06)
 g.market.forEach((id,i)=>{
  if(id<0)return
  const c=gemCard(id),cost=gemCost(g,seat,id),short=gemShort(v,seat,id),move=i+4
  cards.push({key:'gem'+id,deck:'gem',face:String(id),glow:can(move),at:{x:big?(i-2)*wide:(i<3?i-1:i-3.5)*wide,z:big?-.42:i<3?-.8:.12,turn:loose('m'+id,.03),size,up:true},mark:{cardMove:String(move),affordable:String(gemLegal(g,seat,move))},
   label:gemTitle(id)+', '+c.points+'점, 상시 할인 1, 필요한 보석 '+(amounts(cost)||'없음')+(sum(short)?', '+amounts(short)+' 부족':', 구매 가능'),
   ...(play?{pick:()=>can(move)?play(move):tell(amounts(short)+' 더 모으면 살 수 있어요.')}:{})})
 })
 const shelf=(role:number,x:number,z:number,width:number,s:number,mine:boolean)=>{
  // Owned stalls lie grouped by colour: that is exactly the discount they give.
  const ids=g.owned[role]!.slice().sort((a,b)=>a%4-b%4||a-b),gap=Math.min(.34*s,(width-.62*s)/Math.max(1,ids.length-1))
  ids.forEach((id,i)=>cards.push({key:'gem'+id,deck:'gem',face:String(id),at:{x:x+(i-(ids.length-1)/2)*gap,z,y:i*.0105*s,size:s,up:true}}))
  const span=mine?big?.8:.52:big?.3:.2
  g.wallets[role]!.forEach((n,i)=>heap((mine?'me':'seat'+role+'-'),i,n,x+(i-1.5)*span,z+(mine?big?-.44:-.3:big?.4:.24),mine?big?.095:.072:big?.062:.044,
   mine?{badge:String(n),label:gemNames[i]+' 보석 1개 돌려놓기, 내 보석 '+n+'개',mark:{cardMove:String(i+9)},...(can(i+9)?{pick:()=>play!(i+9)}:{})}:undefined))
 }
 shelf(seat,0,big?1.32:1.38,room.half*1.7,big?.62:.4,true)
 others.forEach((role,i)=>shelf(role,(i-(others.length-1)/2)*(others.length===3?big?1.95:.92:big?2.3:1.3),big?-1.42:-1.62,room.half*1.7/others.length,big?.42:.27,false))
 return {cards,gems}
}
