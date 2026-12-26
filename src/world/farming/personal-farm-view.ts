import {validFreePlots,type FreePlot} from './free-farm-save.js'
export type PersonalField={seat:number,plots:FreePlot[]}
export function validPersonalFields(value:unknown,capacity:number):value is PersonalField[]{
 if(!Array.isArray(value)||value.length!==capacity)return false
 return value.every((f,i)=>!!f&&Object.keys(f).length===2&&f.seat===i&&validFreePlots(f.plots))
}
// Same coordinate may contain independently owned legacy crops. Preserve all
// records; render one surface/crop at a time, preferring the viewer's version.
export function visiblePersonalPlots(own:readonly FreePlot[],fields:readonly PersonalField[],seat:number){
 const key=(p:FreePlot)=>[p.region,p.seed,p.x,p.z].join('/')
 const result=new Map(own.map(p=>[key(p),p]))
 for(const field of fields)if(field.seat!==seat)for(const p of field.plots){
  if(!result.has(key(p)))result.set(key(p),p)
 }
 return [...result.values()]
}
