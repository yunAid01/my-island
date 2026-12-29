import type {Region} from '../terrain.ts'
export type FreePlot={region:Region,seed:number,x:number,z:number,crop:number,watered:number,dug:boolean}
export const freeLimit:number,regionLimit:number,freeGrid:number,freeReach:number
export function validFreePlots(v:unknown):v is FreePlot[]