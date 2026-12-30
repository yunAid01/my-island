// Shared static seed-zero movement contract for local account prediction and
// trusted server movement. No DOM, Three.js, browser storage or authority.
import {worldReach} from '../homes/home-bounds.js'
import {advance,walkingGround} from '../travel/journey.ts'
import {townBlocked} from '../plaza/new-town.ts'
import {streetBlocked} from '../plaza/high-street.ts'
import {stageBlocked} from '../plaza/concert.ts'
import {fishingStoreBlocked} from '../fishing/market/fishing-store.ts'
import {fishMarketBlocked} from '../fishing/market/fish-market.ts'
import {tailorBlocked} from '../shops/tailor-shop.ts'
import {nurseryBlocked} from '../homes/boksul-yard.ts'
import {garageBlocked} from '../vehicles/village-garage.ts'
import {barbecueBlocked} from '../plaza/barbecue.ts'
import {mailboxBlocked} from '../mail/mailbox.ts'
import {mileageShopBlocked} from '../shops/mileage-shop.ts'
import {bottaBlocked} from '../botta-village.ts'
import {stationBlocked} from '../city/city.ts'
import {settle} from '../talk/community.ts'
import type {Region} from '../land/terrain.ts'
let homes:ReturnType<typeof settle>['residents']|undefined
export function accountHomePass(x:number,z:number){
 if(![x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<=worldReach)||!Number.isFinite(walkingGround('home',0,x,z)))return false
 homes??=settle('home',0).residents
 return !homes.some(h=>Math.abs(h.x-x)<2.04&&Math.abs(h.z-1.45-z)<1.86)&&
 !(townBlocked(x,z)||streetBlocked(x,z)||stageBlocked(x,z)||fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||
 tailorBlocked(x,z)||nurseryBlocked(x,z)||garageBlocked(x,z)||barbecueBlocked(x,z)||mailboxBlocked(x,z,true)||
 mileageShopBlocked(x,z)||bottaBlocked(x,z)||stationBlocked(x,z))
}
export type StaticFoot={region:Region,seed:0,x:number,y:number,z:number,yaw:number}
export function staticAccountWalk<P extends StaticFoot>(p:P,dx:number,dz:number,elapsed:number,pass:(region:Region,x:number,z:number)=>boolean):P{
 if(!pass(p.region,p.x,p.z)||![dx,dz].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1)||
  !Number.isSafeInteger(elapsed)||elapsed<0||elapsed>250)throw Error('Invalid step')
 const start=p
 let q=p
 for(let ms=elapsed;ms>0;ms-=50){
  const next=advance(p.region,0,q.x,q.z,dx,dz,Math.min(50,ms)/1000,(x,z)=>!pass(p.region,x,z))
  if(!pass(p.region,next.x,next.z))break
  q={...q,...next}
 }
 const distance=Math.hypot(q.x-start.x,q.z-start.z)
 if(distance>5.6*elapsed/1000+.000001)throw Error('Step exceeded movement budget')
 return {...q,yaw:distance>.0001?Math.atan2(dx,dz):q.yaw}
}
