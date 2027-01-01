import {islandParts} from '../../render/travel/island-parts.ts'
import {memberWorld} from '../../world/homes/house-lots.ts'
import type {Spot} from '../../world/talk/resume.ts'

// Whoever left the game on a travel island wakes up there, and that island comes
// just after the start. Wait for it before anything is built: halfway through,
// keys and timers would already ask for rooms that do not exist yet.
export async function awayStart(saved:Spot|null|undefined,parts:()=>Promise<unknown>=islandParts){
 if(saved&&saved.zone!=='home'&&!memberWorld())await parts()
}
