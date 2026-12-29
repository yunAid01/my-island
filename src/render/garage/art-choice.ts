import {previewVehicle,type PreviewVehicleId} from '../../world/garage-preview/catalog.ts'
let displayed:PreviewVehicleId|undefined
// Appearance only. No ownership, save slot, gear ID or presence payload is changed.
export function setGarageArt(id:unknown){
 const v=previewVehicle(id);if(!v)return false
 displayed=v.id;return true
}
export const displayedGarageArt=()=>displayed
export function clearGarageArt(){displayed=undefined}
