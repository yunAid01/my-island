// Optical pilot: a physical fifth plot is selected by authenticated world,
// not by mutable UI resident mode or by client-supplied role/coordinates.
import {accountHomePass} from './account-home-movement.ts'
import {hillHamletHomes} from '../residents/club/hill-hamlet.ts'
import type {AccountWorld} from '../residents/club/world-roster.ts'

const hill=hillHamletHomes[0]
export function accountHousePass(world:AccountWorld,x:number,z:number){
 if(!accountHomePass(x,z))return false
 return world!=='dkrc'||!(Math.abs(x-hill.x)<hill.half&&z>hill.z-hill.back&&z<hill.z+hill.front)
}
