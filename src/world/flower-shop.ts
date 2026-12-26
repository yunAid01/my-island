// The florist on the lane to the west gate, next to the furniture shop.
export const flowerShop={x:-14.5,z:30.2,name:'송이송이 꽃집'} as const
export const flowerDoor={x:-14.5,z:33} as const
export const flowerShopBlocked=(x:number,z:number)=>Math.abs(x-flowerShop.x)<2.45&&Math.abs(z-flowerShop.z)<1.75
export const nearFlowerShop=(x:number,z:number)=>Math.abs(x-flowerDoor.x)<1.9&&z>31.95&&z<34.1
export const flowerShopReserved=(x:number,z:number,margin=0)=>Math.abs(x-flowerShop.x)<3.1+margin&&z>27.9-margin&&z<33.4+margin
