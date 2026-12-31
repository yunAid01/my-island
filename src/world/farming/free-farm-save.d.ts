import type {Region} from '../land/terrain.ts'
export type FreePlot={region:Region,seed:number,x:number,z:number,crop:number,watered:number,dug:boolean}
export const awayLimit:number,isletLimit:number,freeLimit:number,regionLimit:number,freeGrid:number,freeStep:number,freeReach:number
export function validFreePlots(v:unknown):v is FreePlot[]