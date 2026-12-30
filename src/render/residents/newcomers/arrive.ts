import type * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'
import type {Greet} from './greeting.ts'
import type {Voice} from '../../travel/travel-dialogue.ts'
import type {Local} from '../../talk/community.ts'

// The newcomers are many and nobody needs them to step ashore, so their
// models, faces and day come with the later part of the game. Until then, or
// if that part never arrives, the island simply has its first four residents.
export type Guest={dist:number,line:string,local:Local&{greet:Greet}}
type Crowd=typeof import('./crowd.ts')['crowd']
let make:Crowd|undefined,tales:typeof import('../../people/supporting-offer.ts')['supportingOffer']|undefined
const ready=Promise.all([import('./crowd.ts'),import('../../people/supporting-offer.ts')]).then(([c,s])=>{make=c.crowd;tales=s.supportingOffer},()=>{ /* Four is a village too. */ })
export const crowdReady=()=>ready
// Their long linked stories travel with them.
export const crowdTales=()=>tales
export function arrivals(parent:T.Object3D,id:Exclude<Region,'home'>,seed:number){
 let here:ReturnType<Crowd>|undefined
 return (t:number,night:boolean,voice?:Voice,player?:T.Vector3):Guest|undefined=>(here??=make?.(parent,id,seed))?.(t,night,voice,player)
}
