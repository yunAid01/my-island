import {setWestStationLayout,westStationLayout} from '../city/city.ts'
import {hillHamletMode,selectHillHamlet} from '../residents/club/hill-hamlet.ts'
import type {FourWorldId} from './four-worlds.js'

/** Which houses and which station stand in one of the four worlds. */
export function standWorld(id:FourWorldId){selectHillHamlet(id==='dkrc'?5:4);setWestStationLayout(true)}
/** Asks something of that world's ground. The server answers every world in one process, so the ground is put back at once. */
export function onGroundOf<T>(id:FourWorldId,ask:()=>T):T{
 const hill=hillHamletMode(),west=westStationLayout()
 standWorld(id)
 try{return ask()}finally{selectHillHamlet(hill);setWestStationLayout(west)}
}
