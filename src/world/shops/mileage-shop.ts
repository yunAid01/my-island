// The old planter reserve at (-7.6,12.8) has always been excluded from
// village decor, free farming and seeded habitat. Keep both old reservations
// unchanged: relocating the stall must never reclaim a player's legal plot.
export const mileageShopSite={x:14.15,z:30.35,halfWidth:1.52,halfDepth:1.22} as const
export const mileageShopDoor={x:mileageShopSite.x,z:32.55} as const
// Nothing is placed or dug against its walls.
export const mileageShopApron=(x:number,z:number,margin=0)=>Math.abs(x-mileageShopSite.x)<mileageShopSite.halfWidth+.3+margin&&Math.abs(z-mileageShopSite.z)<mileageShopSite.halfDepth+.3+margin
export function mileageShopBlocked(x:number,z:number){
 return Math.abs(x-mileageShopSite.x)<mileageShopSite.halfWidth&&Math.abs(z-mileageShopSite.z)<mileageShopSite.halfDepth
}
export function nearMileageShop(x:number,z:number){
 const {x:a,z:b}=mileageShopSite
 return Math.abs(x-a)<1.45&&z-b>1.35&&z-b<2.65
}
