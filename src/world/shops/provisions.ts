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
