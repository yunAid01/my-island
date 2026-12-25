import type {Region} from './terrain.ts'
// Every crossing needs a ticket. Farther islands cost more, the way home is
// cheap, and nobody is ever stranded: short of miles, the ride home is free.
export type Stop=Region|'city'
export const outbound={amazon:10,squirrel:10,lava:15,ice:15,desert:15,sky:20,deep:20,city:25,moon:30} as const satisfies Record<Exclude<Stop,'home'>,number>
export const homeward=5
export type Quote={price:number,due:number,short:number,free:''|'kind'|'locked'}
type Wallet={miles:number}
export function quote(from:Stop,to:Stop,wallet:Wallet,locked=false):Quote{
 const price=to==='home'?homeward:outbound[to],miles=Number.isSafeInteger(wallet.miles)?wallet.miles:0
 // A purse that cannot be saved is never charged.
 if(locked)return {price,due:0,short:0,free:'locked'}
 if(miles>=price)return {price,due:price,short:0,free:''}
 return to==='home'?{price,due:0,short:0,free:'kind'}:{price,due:price,short:price-miles,free:''}
}
// Paid while stepping aboard, so a trip called off on the way costs nothing.
// A friend's invitation never leaves a guest behind on the pier.
export function board(from:Stop,to:Stop,wallet:Wallet,locked=false){
 const {due,short}=quote(from,to,wallet,locked)
 if(short||!due)return 0
 wallet.miles-=due
 return due
}
