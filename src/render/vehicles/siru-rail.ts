import type {WornLook} from '../../world/pets/pet-looks.ts'
import {siruLook} from '../../world/pets/pet-looks.ts'

// What this player's own 시루 has on, read by the walk outside and by every room.
let worn:number|undefined
export const siruWorn=():WornLook=>siruLook(worn)
export const hangSiru=(n:number|undefined)=>{worn=n}
