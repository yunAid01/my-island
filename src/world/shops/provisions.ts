import type {Settlement} from '../land/settlement.ts'
import {fruitRow,wholeRow} from '../timber/woods-save.js'
import {baitKinds,buyBait} from '../fishing/gear/bait.ts'
export const fruitTrees=[
 {name:'사과',price:15,sale:20,minutes:3},
 {name:'귤',price:20,sale:30,minutes:4},
 {name:'복숭아',price:25,sale:40,minutes:5},
 {name:'배',price:25,sale:40,minutes:5},
 {name:'체리',price:30,sale:50,minutes:6},
 {name:'감',price:20,sale:30,minutes:4},
 {name:'레몬',price:20,sale:30,minutes:4},
 {name:'자두',price:25,sale:40,minutes:5}
] as const
export const baitPrice=baitKinds[0].price
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function buyWorms(s:Settlement,q:number){
 return buyBait(s,0,q)
}
// Bags from before the five newer fruits hold three counts.
export const validFruit=fruitRow
export function changeFruit(s:Settlement,i:number,op:'eat'|'buy'|'store'){
 const fruit=fruitTrees[i]
 if(!Number.isInteger(i)||!fruit||!['eat','buy','store'].includes(op))return false
 if(s.fruit&&!validFruit(s.fruit))return false
 const stock=wholeRow(s.fruit)
 const next=stock[i]!+(op==='eat'?-1:1)
 if(!count(next))return false
 if(op==='buy'){
  if(!count(s.miles)||s.miles<fruit.sale)return false
  s.miles-=fruit.sale
 }
 stock[i]=next
 s.fruit=stock
 return true
}
/** Picked fruit sells at the price the tree itself pays. */
export function sellFruit(s:Settlement,i:number,quantity=1){
 const fruit=fruitTrees[i]
 if(!fruit||!count(quantity)||!quantity||!validFruit(s.fruit)||!count(s.miles))return false
 const stock=wholeRow(s.fruit),miles=s.miles+fruit.sale*quantity
 if(stock[i]!<quantity||!count(miles))return false
 stock[i]=stock[i]!-quantity
 s.fruit=stock;s.miles=miles
 return true
}
export const fruitWorth=(s:Settlement)=>fruitTrees.reduce((sum,f,i)=>sum+f.sale*(s.fruit?.[i]??0),0)
/** Empties the fruit bag; returns the miles earned. */
export const sellAllFruit=(s:Settlement)=>fruitTrees.reduce((sum,f,i)=>{const n=s.fruit?.[i]??0;return sellFruit(s,i,n)?sum+f.sale*n:sum},0)
