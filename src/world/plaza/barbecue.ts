export const barbecueCenter={x:9.4,z:12.2}
export const barbecueSpot={x:barbecueCenter.x,z:barbecueCenter.z+2.4}
export function barbecueBlocked(x:number,z:number){
 return Math.abs(x-barbecueCenter.x)<2.34&&Math.abs(z-barbecueCenter.z)<1.56
}
export function nearBarbecue(x:number,z:number){
 const dz=z-barbecueCenter.z
 return Math.abs(x-barbecueCenter.x)<3.45&&dz>-.6&&dz<3.55&&!barbecueBlocked(x,z)
}
export function barbecueReserved(x:number,z:number){
 const dz=z-barbecueCenter.z
 return Math.abs(x-barbecueCenter.x)<3.15&&dz> -2.3&&dz<3.35
}

// Duration per side, in seconds. Restart the timer after turning a skewer.
export const skewers=[
 {id:'shrimp',name:'새우 꼬치',seconds:3.5},
 {id:'mushroom',name:'버섯 꼬치',seconds:3},
 {id:'meat',name:'고기 꼬치',seconds:4}
] as const
export type Skewer=typeof skewers[number]|{id:'fish',name:string,seconds:number,species:string}
import {fish} from '../fishing/catalog/fishing.ts'
export function fishSkewer(name:string):Skewer|undefined{
 const species=fish.find(f=>f.name===name)
 return species?{id:'fish',name:species.name+' 구이',seconds:4,species:name}:undefined
}
export type GrillPhase='idle'|'grilling'|'ready'|'burnt'
export type Grill={skewer:Skewer,start:number,flipped:boolean}
export const greenStart=.6

export function startGrill(skewer:Skewer,now:number):Grill{
 return {skewer,start:now,flipped:false}
}
export function grillStatus(grill:Grill|null,now:number){
 if(!grill)return {phase:'idle' as const,progress:0,canFlip:false,left:0,wait:0}
 const {skewer:{seconds},start,flipped}=grill
 if(now>=start+seconds)return {phase:'burnt' as const,progress:1,canFlip:false,left:0,wait:0}
 const elapsed=Math.max(0,now-start),ready=now>=start+seconds*greenStart
 const phase:GrillPhase=ready&&flipped?'ready':'grilling'
 return {phase,progress:Math.min(1,elapsed/seconds),canFlip:ready&&!flipped,
  left:Math.max(0,seconds-elapsed),wait:ready?0:seconds*greenStart-elapsed}
}
export function flipGrill(grill:Grill,now:number):Grill{
 return grillStatus(grill,now).canFlip?{...grill,start:now,flipped:true}:grill
}
export function eatGrill(grill:Grill,now:number){
 return grillStatus(grill,now).phase==='ready'?null:grill
}
