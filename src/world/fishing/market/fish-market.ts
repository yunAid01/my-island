import {fish,type Journal} from '../catalog/fishing.ts'

export const fishMarketSite={x:6,z:74.8} as const
export const fishMarketDoor={x:6,z:77} as const
export function fishMarketBlocked(x:number,z:number){
 return Math.abs(x-fishMarketSite.x)<2.55&&Math.abs(z-fishMarketSite.z)<1.45
}
export function fishMarketReserved(x:number,z:number){
 return Math.abs(x-fishMarketSite.x)<3.2&&Math.abs(z-fishMarketSite.z)<2.9
}
export function nearFishMarket(x:number,z:number){
 return Math.abs(x-fishMarketDoor.x)<2.2&&Math.abs(z-fishMarketDoor.z)<1.1&&!fishMarketBlocked(x,z)
}
export function heldFish(book:Journal){
 return fish.filter(f=>Number.isSafeInteger(book[f.name]?.count)&&book[f.name]!.count>0)
  .map(f=>({...f,count:book[f.name]!.count}))
}
export function consumeCaughtFish(book:Journal,name:string,commit:()=>boolean){
 if(!fish.some(f=>f.name===name))return false
 const entry=book[name]
 if(!entry||!Number.isSafeInteger(entry.count)||entry.count<1)return false
 entry.count--
 try{if(commit())return true}catch{/* restore the held fish */}
 entry.count++
 return false
}
