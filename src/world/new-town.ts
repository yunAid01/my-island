// These entrances sit on the pre-existing district lane, with no new land claims.
// Indoor scenes are separate. No existing farms, ornaments or saved land are touched.
import {petShopSite} from './pet-shop-site.ts'
export type TownKey='exchange'|'mineshop'|'mine'|'pets'
export type Site={x:number,z:number,name:string,enter:string}
export const town:Record<TownKey,Site>={
 pets:{x:petShopSite.x,z:petShopSite.door,name:'몽실 펫샵',enter:'몽실 펫샵 들어가기'},
 exchange:{x:8,z:34.35,name:'꾸익 거래소',enter:'꾸익 거래소 들어가기'},
 mineshop:{x:14,z:34.35,name:'곡괭이 상회',enter:'곡괭이 상회 들어가기'},
 mine:{x:19.8,z:38,name:'반짝이 광산',enter:'광산 들어가기'}
}
export const townKeys=Object.keys(town) as TownKey[]
export const isTown=(key:string):key is TownKey=>Object.hasOwn(town,key)
export const townDoor=(key:TownKey)=>({x:town[key].x,z:town[key].z})
export function nearTown(x:number,z:number){return townKeys.find(k=>Math.hypot(x-town[k].x,z-town[k].z)<1.2)}
