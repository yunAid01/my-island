import {baitFor,fish,type Journal} from '../catalog/fishing.ts'
import type {Settlement} from '../../land/settlement.ts'

type Fish=typeof fish[number]
// Anyone with the bait can land its giants, so length stops paying at two metres,
// and at one for ordinary fish, which never outsell a rare one.
export function fishPrice(species:Fish){
 return (species.period==='rare'?60:species.period==='night'?10:6)+Math.ceil((baitFor(species.name)?Math.min(species.period==='rare'?200:100,species.size):species.size)/2)
}
const prices=new Map<string,number>(fish.map(f=>[f.name,fishPrice(f)]))
export function quoteFish(cart:ReadonlyMap<string,number>){
 let total=0
 for(const [name,n] of cart){
  const price=prices.get(name)
  if(!price||!Number.isSafeInteger(n)||n<=0)return 0
  total+=price*n
 }
 return Number.isSafeInteger(total)?total:0
}
export function sellFish(home:Settlement,book:Journal,cart:ReadonlyMap<string,number>){
 const price=quoteFish(cart)
 if(!price||!Number.isSafeInteger(home.miles+price))return 0
 for(const [name,n] of cart)if((book[name]?.count??0)<n)return 0
 // Only the live inventory changes. Best size, donation and lifetime catch stay.
 for(const [name,n] of cart)book[name]!.count-=n
 home.miles+=price
 return price
}
