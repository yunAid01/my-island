import {interiorClear} from '../shops/shop-interiors.ts'
export type GardenInteriorPoint={x:number,z:number}
export function gardenInteriorCanPlace(x:number,z:number,stock:readonly GardenInteriorPoint[]){
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>14||Math.abs(z)>15||Math.abs(x)<=2.8||Math.abs(Math.abs(x)-7.9)<1.05||Math.abs(z-10.3)<.9)return false
 for(const a of [-.55,.55])for(const b of [-.55,.55])if(!interiorClear('garden',x+a,z+b))return false
 return !stock.some(p=>Math.hypot(p.x-x,p.z-z)<1.35)
}
export function gardenInteriorBlocks(x:number,z:number,stock:readonly GardenInteriorPoint[]){return stock.some(p=>Math.hypot(p.x-x,p.z-z)<.72)}
export function gardenCandidate(x:number,z:number,yaw:number){return {x:Math.round((x+1.15*Math.sin(yaw))*20)/20,z:Math.round((z+1.15*Math.cos(yaw))*20)/20}}