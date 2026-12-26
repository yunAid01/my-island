// The farm market: next to the fish market, with an open square between them.
// Everyone sells crops and fruit and buys seeds here, as at the mile shop.
export const produceSite={x:17,z:68.4} as const
export const produceDoor={x:17,z:71.4} as const
export const produceBlocked=(x:number,z:number)=>Math.abs(x-produceSite.x)<3.6&&Math.abs(z-produceSite.z)<2.05
export const nearProduce=(x:number,z:number)=>Math.abs(x-produceDoor.x)<2.6&&Math.abs(z-produceDoor.z)<1&&!produceBlocked(x,z)
// The well in the middle of the square.
export const marketWell={x:11.6,z:69.2,radius:.85} as const
export const squareBlocked=(x:number,z:number)=>produceBlocked(x,z)||Math.hypot(x-marketWell.x,z-marketWell.z)<marketWell.radius||orchardStallBlocked(x,z)
export const squareReserved=(x:number,z:number,margin=0)=>x>2-margin&&x<21.2+margin&&z>65.7-margin&&z<73.6+margin||orchardStallReserved(x,z,margin)
// The orchard stall across the road: fruit, and seeds of the fruit trees.
export const orchardStall={x:-4.1,z:69.2} as const
export const orchardDoor={x:-4.1,z:71.6} as const
export const orchardStallBlocked=(x:number,z:number)=>Math.abs(x-orchardStall.x)<2.15&&Math.abs(z-orchardStall.z)<1.5
export const nearOrchardStall=(x:number,z:number)=>Math.abs(x-orchardDoor.x)<2&&Math.abs(z-orchardDoor.z)<1&&!orchardStallBlocked(x,z)
export const orchardStallReserved=(x:number,z:number,margin=0)=>Math.abs(x-orchardStall.x)<2.6+margin&&z>67-margin&&z<73.6+margin
