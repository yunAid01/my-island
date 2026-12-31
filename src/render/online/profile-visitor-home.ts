import {settlement} from '../../world/land/settlement.ts'
// Standalone games used one local homestead envelope for the two seat layouts.
// Only move fields understood by the online home. Mail has its own storage.
export function visitorHome(data:string|null){
 const home=settlement(data)
 const allowed=new Set([...Object.keys(settlement(null)),'fruit','forged','relics','garage','watercraft','whaleSightings','defeated','orchard','woods','meadow','freePlots','bait','isleBait','rodRack','fishingKit','seeds','fireUntil','decor','build','eastFarm','forage','insects','furniture','furnitureRooms','roomFinishes','aquarium','cupboard','dishes','shares','mine','petRack','halls'])
 for(const k of Object.keys(home))if(!allowed.has(k))Reflect.deleteProperty(home,k)
 home.plots=home.plots.map(({dug,crop,watered})=>({dug,crop,watered}))
 return home
}
