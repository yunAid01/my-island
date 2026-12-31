import {recipes,type Yard} from '../homes/yard.ts'
import type {Decor} from '../plaza/village-decor.ts'
import {kindOf,petHouseCode,propCodeOf,slotCode} from './kinds.ts'
import {yardCell} from '../homes/yard.ts'
import {toWorld} from '../homestead/isle-frame.ts'
import {grid,type Piece} from './pieces.ts'
import {isWork,owned,workCode,works} from './works.ts'

// Ornaments bought in the shops are single objects. Set down freely, one leaves
// the bag; picked up, it returns. Yard pieces keep their numbered slot.
type Purse={miles:number,wood:number,decor?:Decor,isles?:Record<string,number>}
export type Stocked={code:number,name:string,count:number,price?:string}
const bagLimit=120 // as many as a save holds, so clearing a shared islet always fits
const isProp=(code:number)=>kindOf(code)?.slot===undefined&&kindOf(code)?.prop!==undefined
const inHand=(yard:Yard,pieces:readonly Piece[],i:number)=>yard[i]==='bag'&&!pieces.some(p=>p.code===slotCode+i)
export function stock(s:Purse,yard:Yard,pieces:readonly Piece[]):Stocked[]{
 const out:Stocked[]=[{code:petHouseCode,name:kindOf(petHouseCode)!.name,count:placed(pieces,petHouseCode)?0:1}]
 const bag=new Map<number,number>()
 for(const item of s.decor??[])if(item.length===1){const code=propCodeOf(item[0]);if(code>=0)bag.set(code,(bag.get(code)??0)+1)}
 for(const [code,count] of bag)out.push({code,name:kindOf(code)!.name,count})
 recipes.forEach((r,i)=>{if(inHand(yard,pieces,i))out.push({code:slotCode+i,name:r.name,count:1})})
 recipes.forEach((r,i)=>{if(yard[i]===null)out.push({code:slotCode+i,name:r.name,count:0,price:[r.wood?'목재 '+r.wood:'',r.miles?r.miles+'마일':''].filter(Boolean).join(' + ')})})
 return out
}
const placed=(pieces:readonly Piece[],code:number)=>pieces.filter(p=>p.code===code).length
// Ordered from 꾸익 건설 and not standing anywhere yet.
export const inStore=(s:Purse,pieces:readonly Piece[]):Stocked[]=>works.map((w,i)=>({code:workCode+i,name:w.name,count:owned(s,workCode+i)-placed(pieces,workCode+i)})).filter(w=>owned(s,w.code)>0)
export function inStock(s:Purse,yard:Yard,pieces:readonly Piece[],code:number){
 if(isWork(code))return owned(s,code)>placed(pieces,code)
 const kind=kindOf(code)
 if(kind?.pet)return !placed(pieces,code)
 if(!kind?.prop)return true
 return kind.slot!==undefined?inHand(yard,pieces,kind.slot):!!s.decor?.some(d=>d.length===1&&propCodeOf(d[0])===code)
}
export function buySlot(s:Purse,yard:Yard,i:number){
 const r=recipes[i]
 if(!r||yard[i]!==null)return '이미 가지고 있어.'
 if(s.wood<r.wood)return '도구에서 나무를 베어 목재를 모아 줘.'
 if(s.miles<r.miles)return '마일이 조금 더 필요해.'
 s.wood-=r.wood;s.miles-=r.miles;yard[i]='bag'
 return ''
}
// Move bought ornaments between the bag and the lawn to match a new layout.
// Nothing changes unless every one of them can be accounted for.
export function exchange(s:Purse,before:readonly Piece[],after:readonly Piece[]){
 for(const code of new Set(after.map(p=>p.code)))if(isWork(code)&&placed(after,code)>Math.max(owned(s,code),placed(before,code)))return '남은 게 없어. 꾸익 건설에서 더 주문해 줘.'
 if(placed(after,petHouseCode)>1)return '펫 집은 하나뿐이야.'
 const change=new Map<number,number>()
 for(const p of after)if(isProp(p.code))change.set(p.code,(change.get(p.code)??0)-1)
 for(const p of before)if(isProp(p.code))change.set(p.code,(change.get(p.code)??0)+1)
 if([...change.values()].every(n=>!n))return ''
 const next=(s.decor??[]).slice()
 for(const [code,n] of change){
  for(let i=n;i<0;i++){
   const at=next.findIndex(d=>d.length===1&&propCodeOf(d[0])===code)
   if(at<0)return '가방에 남은 게 없어.'
   next.splice(at,1)
  }
  for(let i=0;i<n;i++)next.push([kindOf(code)!.prop!])
 }
 if(next.length>bagLimit&&next.length>(s.decor?.length??0))return '마을 소품 가방이 가득 차서 담을 수 없어.'
 s.decor=next
 return ''
}
// Ornaments set out with the village decorating table, where they stand in the
// world. Gift barrels keep to that table: the shared record knows their place.
export const decorPieces=(role:number,decor:Decor)=>decor.flatMap((item,i)=>{
 const code=item.length===4?propCodeOf(item[0]):-1
 if(item.length!==4||code<0)return []
 return [{i,piece:grid(role,{code,tint:0,...toWorld(item[1],item[2]),turn:(360-item[3]*90)%360})}]
})
// Pieces still on the old yard squares, as if they had been set down freely.
export function yardPieces(role:number,owner:number,yard:Yard):Piece[]{
 return yard.flatMap((slot,i)=>{
  if(!Array.isArray(slot))return []
  const {x,z}=yardCell(owner,slot[0],slot[1])
  return [grid(role,{code:slotCode+i,tint:0,x,z,turn:(360-slot[2]*90)%360})]
 })
}
