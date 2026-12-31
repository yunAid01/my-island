import {close,openSoil,type Point} from './free-farm.ts'
import type {FreePlot} from './free-farm-save.js'
import {onIslet} from './home-beds.ts'
import type {Region} from '../land/terrain.ts'

// Open lawn of 꾸익섬, where whoever digs a bed digs it for the whole world.
// Home islets and the fifth member's yard stay their owner's. Saved coordinates.
export type LawnBed={x:number,z:number,crop:number,watered:number}
export const lawnLimit=48
export const sharedLand=(region:Region,p:Point)=>region==='home'&&!onIslet(p)
export const lawnFits=(beds:readonly Point[],p:Point,blocked?:(x:number,z:number)=>boolean)=>
 sharedLand('home',p)&&!beds.some(q=>close(p,q))&&openSoil('home',0,p,blocked)
export const asPlots=(beds:readonly LawnBed[]):FreePlot[]=>beds.map(p=>({region:'home',seed:0,...p,dug:true}))
