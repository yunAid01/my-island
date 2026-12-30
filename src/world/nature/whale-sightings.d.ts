import type {Region} from '../land/terrain.ts'
export type WhaleKey='humpback'|'ember-whale'|'cloud-whale'|'beluga'|'river-dolphin'|'sperm-whale'|'sandglass-whale'|'leaf-whale'|'moon-whale'
export type WhaleSpec={key:WhaleKey,region:Region,water:'sea'|'lake'|'deep'|'sky'|'starlight',name:string,kind:string,description:string,color:number,size:number,odds:number}
export const whaleCatalog:readonly WhaleSpec[]
export function validWhaleSightings(value:unknown):value is WhaleKey[]
export function chooseWhale(region:Region,water:string,roll:number):WhaleSpec|undefined
export function recordWhale(home:{whaleSightings?:WhaleKey[]},key:unknown):boolean
