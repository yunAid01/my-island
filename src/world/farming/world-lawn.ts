import {onGroundOf} from '../accounts/world-ground.ts'
import type {FourWorldId} from '../accounts/four-worlds.js'
import type {Point} from './free-farm.ts'
import {lawnFits} from './shared-lawn.ts'

/** The server's answer to a new lawn bed, on the ground the players of that world stand on. */
export const worldLawnFits=(id:FourWorldId)=>(beds:readonly Point[],p:Point)=>onGroundOf(id,()=>lawnFits(beds,p))
