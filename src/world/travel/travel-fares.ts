import type {Region} from '../land/terrain.ts'
// Every crossing needs a ticket. Farther islands cost more, the way home is
// cheap, and nobody is ever stranded: short of miles, the ride home is free.
// The city train is the grand trip: the same 50 miles each way.
export type Stop=Region|'city'
export const outbound={amazon:20,squirrel:20,lava:20,ice:20,desert:20,sky:30,deep:20,city:50,moon:30} as const satisfies Record<Exclude<Stop,'home'>,number>
export const homeward=10,cityHomeward=50
export type Quote={price:number,due:number,short:number,free:''|'kind'|'locked'}
type Wallet={miles:number}
export function quote(from:Stop,to:Stop,wallet:Wallet,locked=false):Quote{
 const price=to==='home'?from==='city'?cityHomeward:homeward:outbound[to],miles=Number.isSafeInteger(wallet.miles)?wallet.miles:0
 // A purse that cannot be saved is never charged.
 if(locked)return {price,due:0,short:0,free:'locked'}
 if(miles>=price)return {price,due:price,short:0,free:''}
 return to==='home'?{price,due:0,short:0,free:'kind'}:{price,due:price,short:price-miles,free:''}
}
// Paid while stepping aboard, so a trip called off on the way costs nothing.
// A group invitation checks each passenger's purse separately.
export function board(from:Stop,to:Stop,wallet:Wallet,locked=false){
 const {due,short}=quote(from,to,wallet,locked)
 if(short||!due)return 0
 wallet.miles-=due
 return due
}

export function partyFare(wallet:()=>Wallet,locked:()=>boolean,onPaid:(to:Stop,amount:number)=>void=()=>{}){
 const paid=new Map<string,Stop>()
 function canPay(to:Stop){return to!=='home'&&!locked()&&quote('home',to,wallet()).short===0}
 function pay(id:string,to:Stop){
  if(paid.has(id))return paid.get(id)===to
  if(!canPay(to))return false
  const amount=board('home',to,wallet())
  if(!amount)return false
  paid.set(id,to)
  onPaid(to,amount)
  return true
 }
 return {canPay,pay}
}
