import {furnishings} from './furniture.ts'
import {islandStart} from './furniture-sets.ts'

// One island day begins at 06:00 KST (21:00 UTC on the previous date).
// Recommendations are not inventory limits: players can buy any eligible item.
export const furnitureShopDay=(epochMs:number)=>Math.floor((epochMs+3*3600000)/86400000)

export function furnitureRecommendations(epochMs:number):number[]{
 const day=furnitureShopDay(epochMs)
 if(!Number.isSafeInteger(day))return []
 // Seasonal stock and story rewards keep their own catalog rules. In
 // particular, their midnight change must not affect this 06:00 rotation.
 const items=furnishings.map((_,i)=>i).filter(i=>i!==19&&i!==20&&i<islandStart)
 if(!items.length)return []
 const offset=((day*7)%items.length+items.length)%items.length
 return Array.from({length:Math.min(6,items.length)},(_,i)=>items[(offset+i)%items.length]!)
}
