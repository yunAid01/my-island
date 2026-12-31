import {nearPoints} from '../land/near.ts'
import {mileageShopBlocked} from '../shops/mileage-shop.ts'
// One row along the shopping street, west and east of the main road. The gaps
// leave five flower and mushroom spots of the shared catalogue where they are.
export const shops=[
 {id:'cafe',name:'별콩 커피',x:-12.7,z:30.2,door:{x:-12.7,z:33}},
 {id:'furniture',name:'나뭇결 가구점',x:-25.05,z:30.2,door:{x:-25.05,z:33.35}}
] as const
// The old shop street is now the lane from the plaza to the west gate.
export const marketLane={left:-31,right:-3,z:34.35,halfWidth:1.15} as const
// A small round stop with a signpost, half way to the gate.
export const laneStop={x:-30.4,z:34.35,radius:1.72} as const
export const laneSign={x:-32.2,z:35.95} as const
export function marketReserved(x:number,z:number,margin=0){
 return x>=marketLane.left-margin&&x<=marketLane.right+margin&&Math.abs(z-marketLane.z)<=marketLane.halfWidth+margin
}
export const streetCorner={x:4.6,z:6.6}
export const streetLamps=[streetCorner,{x:-15.75,z:32.2},{x:-28.9,z:32.2},{x:4,z:32.2},{x:14.15,z:32.2},{x:7.2,z:9.2},{x:5.9,z:18.4},{x:-3,z:55},{x:3,z:65},{x:3.2,z:76.4},{x:21.1,z:44.3},{x:33,z:44}] as const
export function streetLight(epochMs:number){
 const hour=((epochMs/3600000+9)%24+24)%24
 const m=Math.max(0,Math.min(1,Math.max(6.5-hour,hour-17.5)))
 return m*m*(3-2*m)
}
const nearLamp=nearPoints(streetLamps.map(p=>[p.x,p.z]))
export function storeBlocked(x:number,z:number,margin=0){
 return nearLamp(x,z,.6+margin)||shops.some(s=>Math.abs(x-s.x)<(s.id==='cafe'?2.28:3.1)+margin&&Math.abs(z-s.z)<1.83+margin)
}
// Walking also goes round the signpost; seeded plants keep reading storeBlocked.
export const streetBlocked=(x:number,z:number)=>storeBlocked(x,z)||mileageShopBlocked(x,z)||Math.hypot(x-laneSign.x,z-laneSign.z)<.38
export function atStore(x:number,z:number){
 return shops.find(s=>Math.abs(s.x-x)<2.35&&z-s.z>=1.83&&z-s.z<=4.2)
}
export const duty=(now:number)=>Math.floor((now+32400000)/86400000)%4
export const price={tea:5,cookie:7,sikhye:6,egg:4}
export function order(wallet:{miles:number},kind:keyof typeof price){
 if(wallet.miles<price[kind])return false
 wallet.miles-=price[kind]
 return true
}
