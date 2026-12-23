import type {Settlement} from './settlement.ts'
export const fruitTrees=[
 {name:'사과',price:15,sale:20,minutes:3},
 {name:'귤',price:20,sale:30,minutes:4},
 {name:'복숭아',price:25,sale:40,minutes:5}
] as const
export const baitPrice=5
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function buyWorms(s:Settlement,q:number){
 if((q!==1&&q!==5)||!count(s.miles)||!count(s.worms)||s.miles<q*baitPrice||!count(s.worms+q))return false
 s.miles-=q*baitPrice
 s.worms+=q
 return true
}
export function validFruit(data:unknown):data is number[]{
 return Array.isArray(data)&&data.length===3&&Object.keys(data).length===3&&data.every(count)
}
export function changeFruit(s:Settlement,i:number,op:'eat'|'buy'|'store'){
 const fruit=fruitTrees[i]
 if(!Number.isInteger(i)||!fruit||!['eat','buy','store'].includes(op))return false
 const stock=s.fruit??[0,0,0]
 if(!validFruit(stock))return false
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
