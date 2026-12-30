import type {Region} from '../../land/terrain.ts'
import type {CampusWeather} from '../../sky/campus-time.ts'
export type PhysicalHabitat='river'|'lake'|'pond'|'sea'|'deep'
export type FishKind='bream'|'trout'|'puffer'|'catfish'|'gar'|'eel'|'ray'|'flat'|'carp'|'guppy'|'horse'|'angler'
export type FishCell={region:Region,physicalHabitat:PhysicalHabitat,water:'lake'|'pool'|'sea'|'deep',label:string}
export type FishDiversity=FishCell&{name:string,period:'day'|'night'|'rare',hours:readonly [number,number],weather:'clear'|'cloud'|'rain'|'any',kind:FishKind,color:number,size:number,fin:number,pearl:number,motif:number,variant:number,rod?:'star',habitat?:'sea'|'fresh'|'pool'|'deep'}
export type FishContext={habitat:PhysicalHabitat,weather:CampusWeather|null}
export const habitatFish:readonly FishDiversity[]
export const fishHabitats:readonly FishCell[]
export const originalFishCount:162
export function habitatFishAvailable(spec:FishDiversity,hour:number,context?:FishContext):boolean