export const petShopSite={x:-22.6,z:31,door:34.35,w:1,d:1.4}
export function petShopBlocked(x:number,z:number){
 return Math.abs(x-petShopSite.x)<petShopSite.w&&Math.abs(z-petShopSite.z)<petShopSite.d
}
