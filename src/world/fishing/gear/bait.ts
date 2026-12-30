import type {Settlement} from '../../land/settlement.ts'

// Rare rates are conditional on landing a fish. All other catches still
// use ordinary day/night pools. Worms retain the legacy 8% probability.
export const baitKinds=[
 {id:'worm',name:'지렁이',price:5,rare:.08},
 {id:'dough',name:'곡물 떡밥',price:8,rare:.12},
 {id:'shrimp',name:'새우 미끼',price:12,rare:.18},
 {id:'pearl',name:'진주빛 특제 미끼',price:18,rare:.24}
] as const
export type BaitStock={selected:number,stock:number[]}
const natural=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
const kind=(i:number)=>Number.isInteger(i)&&i>=0&&i<baitKinds.length
export function validBait(b:unknown):b is BaitStock{
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.getPrototypeOf(b)!==Object.prototype)return false
 const item=b as BaitStock
 return Object.keys(item).length===2&&Object.hasOwn(item,'selected')&&kind(item.selected)&&Object.hasOwn(item,'stock')&&
  Array.isArray(item.stock)&&item.stock.length===3&&Object.keys(item.stock).length===3&&item.stock.every(natural)
}
export const selectedBait=(s:Settlement)=>validBait(s.bait)?s.bait.selected:0
export function baitCount(s:Settlement,i:number){
 return i===0?s.worms:kind(i)&&validBait(s.bait)?s.bait.stock[i-1]!:0
}
export const rareChance=(i:number)=>kind(i)?baitKinds[i]!.rare:baitKinds[0].rare
function stock(s:Settlement){return s.bait??={selected:0,stock:[0,0,0]}}
export function buyBait(s:Settlement,i:number,q:number){
 if(!kind(i)||(q!==1&&q!==5)||!natural(s.miles)||!natural(s.worms)||s.bait!==undefined&&!validBait(s.bait))return false
 const count=baitCount(s,i),cost=baitKinds[i]!.price*q
 if(s.miles<cost||!natural(count+q))return false
 s.miles-=cost
 if(i===0)s.worms+=q
 else stock(s).stock[i-1]=count+q
 return true
}
export function selectBait(s:Settlement,i:number){
 if(!kind(i)||s.bait!==undefined&&!validBait(s.bait)||(i!==0&&!baitCount(s,i)))return false
 if(i===0&&!s.bait)return true
 stock(s).selected=i
 return true
}
export function consumeBait(s:Settlement){
 if(s.bait!==undefined&&!validBait(s.bait))return false
 const i=selectedBait(s),count=baitCount(s,i)
 if(!natural(count)||count===0)return false
 if(i===0)s.worms--
 else stock(s).stock[i-1]=count-1
 return true
}