import {coasterStation,coasterStationBlocked} from '../monsters/star-run.ts'
import {activePlotBlocked,emptyPlotBlocked,promenadeBlocked} from './park-footprints.ts'
import {gardenSite,gardenWalkable,gardenBridgeBlocked} from './park-garden-district.ts'
import {parkTreeBlocked} from './park-timber.ts'
import {petParkSite,petParkBlocked} from './park-pet-play.ts'
import {hauntedGoal,hauntedBlocked} from './park-haunt.ts'
import {railGoal,railBlocked} from './park-rail.ts'
import {zooGoal,flowerGoal,zooBlocked,flowerBlocked} from './park-zones.ts'
import {ticketHallBlocked,validPass} from './park-tickets.ts'
import type {SnackKind} from '../plaza/snack.ts'

export const price={wheel:30,carousel:20,ship:25} as const
export type RideKind=keyof typeof price
export const landmarks=[
 {site:10,kind:'tower',x:-50,z:-17,radius:5.5,blurb:'서쪽 별빛 광장 꼭대기에서 바다가 보여요. 긴장을 푸는 순간, 슝!'},
 {site:11,kind:'cups',x:0,z:-55,radius:7,blurb:'북쪽 달빛 정원에서 빙글빙글! 찻잔마다 도는 방향과 속도가 달라요.'},
 {site:12,kind:'swing',x:50,z:-17,radius:8,blurb:'동쪽 하늘길을 날아 봐요. 회전이 빨라질수록 그네가 활짝 펼쳐져요.'}
] as const
export type Landmark=typeof landmarks[number]
export const landmark=(site:number)=>landmarks.find(v=>v.site===site)
export const rideNames={wheel:'관람차',carousel:'회전목마',ship:'바이킹',tower:'별똥 타워',cups:'달빛 찻잔',swing:'구름 그네'}
export const isRide=(kind:unknown):kind is RideKind=>typeof kind==='string'&&Object.hasOwn(price,kind)
export type Park={sites:(RideKind|null)[],tickets:number,best:number,pass?:string}
export const parkPads=[{x:-14,z:-6},{x:14,z:-6},{x:-14,z:7},{x:14,z:7}]
export const boardHouse={x:6,z:3.6}
export function parkGoal(i:number){
 if(i===gardenSite.site)return {...gardenSite.goal}
 if(i===petParkSite.site)return {...petParkSite.goal}
 if(i===13)return hauntedGoal
 if(i===15)return railGoal
 if(i===16)return {...zooGoal}
 if(i===17)return {...flowerGoal}
 const ride=landmark(i)
 if(ride)return {x:ride.x,z:ride.z+ride.radius+1.3}
 if(i===6)return {x:22.5,z:2.91}
 if(i===8)return {...coasterStation.goal}
 if(i===7)return {x:boardHouse.x,z:boardHouse.z+2.5}
 const pad=parkPads[i]
 return pad?{x:pad.x-Math.sign(pad.x)*2,z:pad.z+5.5}:{x:0,z:2.55}
}
export function parkClear(x:number,z:number,sites?:readonly (RideKind|null)[]){
 // Keep the original rides and promenade. New paths go around the carts,
 // the old north garden, the west station, the palace and the splash fountain.
 const ax=Math.abs(x)
 if(x>63)return gardenWalkable(x,z)
 if(gardenBridgeBlocked(x,z))return false
 if(ax>63||z< -70||z>14||hauntedBlocked(x,z)||railBlocked(x,z)||petParkBlocked(x,z)||zooBlocked(x,z)||flowerBlocked(x,z))return false
 if(landmarks.some(r=>(x-r.x)**2+(z-r.z)**2<=r.radius*r.radius))return false
 if(coasterStationBlocked(x,z))return false
 if(ax<7.24&&Math.abs(z+25)<4.7||Math.hypot(x-26,z+23)<4.38)return false
 if(Math.abs(x-30.8)<1.45&&Math.abs(z+12.5)<1.35)return false
 if(Math.hypot(x-boardHouse.x,z-boardHouse.z)<=2.08)return false
 if(Math.abs(ax-20.24)<1.54&&Math.abs(z-2.91)<1.64)return false
 if(promenadeBlocked(x,z)||ticketHallBlocked(x,z))return false

 if(parkTreeBlocked(x,z))return false
 // Static callers (NPC and scenery placement) reserve all possible ride pads.
 // A player actually visiting sees the current plot: bare grass and stone
 // are walkable, whereas the sign and flower pots are solid.
 return !(ax<9.03&&Math.abs(z+5)<6.56)&&parkPads.every((p,i)=>
  sites&&sites[i]===null?!emptyPlotBlocked(x-p.x,z-p.z):!activePlotBlocked(x-p.x,z-p.z))
}
export const concessions=[
 {kind:'popcorn',label:'버터 팝콘',cost:2},
 {kind:'cookie',label:'별 쿠키',cost:1},
 {kind:'tea',label:'따뜻한 차',cost:1},
 {kind:'shrimp',label:'새우꼬치',cost:3},
 {kind:'meat',label:'바비큐 꼬치',cost:4}
] as const satisfies readonly {kind:SnackKind,label:string,cost:number}[]
export function buySnack(park:Park,kind:SnackKind){
 const item=concessions.find(d=>d.kind===kind)
 if(!item||park.tickets<item.cost)return false
 park.tickets-=item.cost
 return true
}
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=1e7
export function readPark(raw:string|null):Park{
 try{
  const p=JSON.parse(raw??'null')
  if(p&&count(p.best)&&count(p.tickets)&&Array.isArray(p.sites)&&p.sites.length===parkPads.length&&p.sites.every((v:unknown)=>v===null||isRide(v)))
   return {sites:p.sites,tickets:p.tickets,best:p.best,...(validPass(p.pass)?{pass:p.pass}:{})}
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
