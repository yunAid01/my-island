import {petShopBlocked} from './pet-shop-site.ts'
export const shops=[
 {id:'cafe',name:'별콩 커피',x:-19,z:31,door:{x:-19,z:33.8}},
 {id:'furniture',name:'나뭇결 가구점',x:-27,z:31,door:{x:-27,z:34.15}}
] as const
// South-facing shops share a pedestrian street, clear of farm plots and orchard.
export const marketLane={left:-31,right:-3,z:34.35,halfWidth:1.15} as const
// The lane closes on a small round stop. Only its signpost has a footprint.
export const laneStop={x:-30.4,z:34.35,radius:1.72} as const
export const laneSign={x:-32.2,z:35.95} as const
export function marketReserved(x:number,z:number,margin=0){
 return x>=marketLane.left-margin&&x<=marketLane.right+margin&&Math.abs(z-marketLane.z)<=marketLane.halfWidth+margin
}
export const streetCorner={x:2.15,z:-5.3}
export const streetLamps=[streetCorner,{x:-30,z:37},{x:-22,z:37},{x:-3,z:9},{x:-3,z:18},{x:-3,z:55},{x:3,z:65},{x:-2.75,z:76.15},{x:21.1,z:44.3},{x:33,z:41.7}] as const
export function streetLight(epochMs:number){
 const hour=((epochMs/3600000+9)%24+24)%24
 const m=Math.max(0,Math.min(1,Math.max(6.5-hour,hour-17.5)))
 return m*m*(3-2*m)
}
export function storeBlocked(x:number,z:number,margin=0){
 return streetLamps.some(p=>Math.hypot(x-p.x,z-p.z)<.6+margin)||shops.some(s=>Math.abs(x-s.x)<(s.id==='cafe'?2.28:3.1)+margin&&Math.abs(z-s.z)<1.83+margin)
}
// Walking also goes round the signpost; seeded plants keep reading storeBlocked.
export const streetBlocked=(x:number,z:number)=>petShopBlocked(x,z)||storeBlocked(x,z)||Math.hypot(x-laneSign.x,z-laneSign.z)<.38
export function atStore(x:number,z:number){
 return shops.find(s=>Math.abs(s.x-x)<2.35&&z-s.z>=1.83&&z-s.z<=4.2)
}
export const duty=(now:number)=>Math.floor((now+32400000)/86400000)%4
export const price={tea:5,cookie:7}
export function order(wallet:{miles:number},kind:keyof typeof price){
 if(wallet.miles<price[kind])return false
 wallet.miles-=price[kind]
 return true
}
