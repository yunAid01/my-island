import {tackleSite} from '../../harbor/harbor-district.ts'
// The front door faces the lane to the south; the shop is 4 m wide and 2.4 m deep.
export const fishingStoreSite=tackleSite
export const fishingStoreDoor={x:tackleSite.x,z:tackleSite.z+2.15} as const
export const fishingStoreBlocked=(x:number,z:number)=>Math.abs(x-fishingStoreSite.x)<2.05&&Math.abs(z-fishingStoreSite.z)<1.27
export const fishingStoreReserved=(x:number,z:number,margin=0)=>Math.abs(x-fishingStoreSite.x)<2.9+margin&&Math.abs(z-fishingStoreSite.z)<2.9+margin
export const nearFishingStore=(x:number,z:number)=>Math.hypot(x-fishingStoreDoor.x,z-fishingStoreDoor.z)<1.15&&!fishingStoreBlocked(x,z)
