export const price={wheel:30,carousel:20,ship:25} as const
export type RideKind=keyof typeof price
export const rideNames={wheel:'관람차',carousel:'회전목마',ship:'바이킹'}
export const isRide=(kind:unknown):kind is RideKind=>typeof kind==='string'&&Object.hasOwn(price,kind)
export type Park={sites:(RideKind|null)[],tickets:number,best:number}
export const parkPads=[{x:-14,z:-6},{x:14,z:-6},{x:-14,z:7},{x:14,z:7}]
export function parkGoal(i:number){
 const pad=parkPads[i]
 return pad?{x:pad.x-Math.sign(pad.x)*2,z:pad.z+5.5}:{x:0,z:2.55}
}
export function parkClear(x:number,z:number){
 // The north gardens were sealed off where the rink met the two ride pads.
 // Two side promenades run around the pads without narrowing their clearances.
 return Math.abs(x)<=(z<=1.12?20.48:18)&&Math.abs(z)<=14&&!(Math.abs(x)<9.03&&Math.abs(z+5)<6.56)&&
  parkPads.every(p=>Math.abs(x-p.x)>5.02||Math.abs(z-p.z)>5.12)
}
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=1e7
export function readPark(raw:string|null):Park{
 try{
  const p=JSON.parse(raw??'null')
  if(p&&count(p.best)&&count(p.tickets)&&Array.isArray(p.sites)&&p.sites.length===parkPads.length&&p.sites.every((v:unknown)=>v===null||isRide(v)))
   return {sites:p.sites,tickets:p.tickets,best:p.best}
 }catch{}
 return {sites:[null,null,null,null],tickets:50,best:0}
}
export function changeRide(park:Park,i:number,next:RideKind|null){
 const current=park.sites[i]
 if(!Number.isInteger(i)||current===undefined||current===next||(next!==null&&!isRide(next)))return false
 const balance=park.tickets+(current?price[current]:0)-(next?price[next]:0)
 if(balance<0)return false
 park.sites[i]=next
 park.tickets=Math.min(1e7,balance)
 return true
}
export function earnTickets(park:Park,score:number){
 if(!count(score))return 0
 park.best=Math.max(park.best,score)
 const reward=Math.min(1e7-park.tickets,5+score*2)
 park.tickets+=reward
 return reward
}
