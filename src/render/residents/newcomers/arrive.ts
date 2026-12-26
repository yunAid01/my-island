import type * as T from 'three'
import type {Region} from '../../../world/terrain.ts'
import type {Voice} from '../../travel-dialogue.ts'
import type {Local} from '../../community.ts'

// The newcomers are many and nobody needs them to step ashore, so their
// models, faces and day come with the later part of the game. Until then, or
// if that part never arrives, the island simply has its first four residents.
export type Guest={dist:number,line:string,local:Local}
type Crowd=typeof import('./crowd.ts')['crowd']
let make:Crowd|undefined
const ready=import('./crowd.ts').then(m=>{make=m.crowd},()=>{ /* Four is a village too. */ })
export const crowdReady=()=>ready
export function arrivals(parent:T.Object3D,id:Exclude<Region,'home'>,seed:number){
 let here:ReturnType<Crowd>|undefined
 return (t:number,night:boolean,voice?:Voice,player?:T.Vector3):Guest|undefined=>(here??=make?.(parent,id,seed))?.(t,night,voice,player)
}
