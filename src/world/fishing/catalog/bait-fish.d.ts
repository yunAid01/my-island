import type {Region} from '../../land/terrain.ts'
import type {FishKind,PhysicalHabitat} from './fish-diversity.js'
export type BaitShape='ball'|'shrimp'|'grub'|'leaf'|'slice'|'bug'|'jelly'
/** `any`: islands whose castable water is all of one kind. */
export type IsleBait={region:Region,water:'fresh'|'sea'|'any',id:string,name:string,price:number,rare:number,shape:BaitShape,color:number,accent:number}
export type BaitFish={region:Region,name:string,period:'day'|'night'|'rare',color:number,size:number,kind:FishKind,bait:string,fin:number,pearl:number,motif:number,variant:number,physicalHabitat:PhysicalHabitat}
export const isleBaits:readonly IsleBait[]
export const baitFish:readonly BaitFish[]
