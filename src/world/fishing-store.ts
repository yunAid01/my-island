// The public harbour margin was already unavailable for home plots and decor.
// Front door faces the promenade, away from the villa and beach.
export const fishingStoreSite={x:-5.8,z:77.2} as const
export const fishingStoreDoor={x:-3.65,z:77.2} as const
export const fishingStoreBlocked=(x:number,z:number)=>Math.abs(x-fishingStoreSite.x)<1.27&&Math.abs(z-fishingStoreSite.z)<2.05
export const fishingStoreReserved=(x:number,z:number)=>Math.abs(x-fishingStoreSite.x)<2.8&&Math.abs(z-fishingStoreSite.z)<2.35
export const nearFishingStore=(x:number,z:number)=>Math.hypot(x-fishingStoreDoor.x,z-fishingStoreDoor.z)<1.15&&!fishingStoreBlocked(x,z)
