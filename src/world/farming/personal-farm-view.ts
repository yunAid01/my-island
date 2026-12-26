import {validFreePlots,type FreePlot} from './free-farm-save.js'
const plotKey=(p:FreePlot)=>[p.region,p.seed,p.x,p.z].join('/')
export type PersonalField={seat:number,plots:FreePlot[]}
export function validPersonalFields(value:unknown,capacity:number):value is PersonalField[]{
 if(!Array.isArray(value)||value.length!==capacity)return false
 return value.every((f,i)=>!!f&&Object.keys(f).length===2&&f.seat===i&&validFreePlots(f.plots))
}
// Same coordinate may contain independently owned legacy crops. Preserve all
// records; render one surface/crop at a time, preferring the viewer's version.
export function visiblePersonalPlots(own:readonly FreePlot[],fields:readonly PersonalField[],seat:number){
 const key=plotKey
 const result=new Map(own.map(p=>[key(p),p]))
 for(const field of fields)if(field.seat!==seat)for(const p of field.plots){
  if(!result.has(key(p)))result.set(key(p),p)
 }
 return [...result.values()]
}

// Combine read-only public projections; preserve independently owned crops.
export function visibleCommonPlots(personal:readonly FreePlot[],shared:readonly FreePlot[]){
 const result=new Map(personal.map(p=>[plotKey(p),p]))
 for(const p of shared)if(!result.has(plotKey(p)))result.set(plotKey(p),p)
 return [...result.values()]
}
