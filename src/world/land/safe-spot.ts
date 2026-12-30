import {ids,type Region} from './terrain.ts'
import {walkingGround} from '../travel/journey.ts'

export type SafeGround=(zone:Region,seed:number,x:number,z:number)=>boolean
type Place={zone:Region,seed:number,x:number,z:number}
// The place itself when someone can stand there, or the closest one round it.
// A car on the road or a seat above the water ends up on firm ground nearby.
export function nearestSafe({zone,seed,x,z}:Place,safe:SafeGround,reach=16){
 if(!ids.includes(zone))return null
 const stands=(u:number,v:number)=>{
  const ground=walkingGround(zone,seed,u,v)
  return ground!==null&&Number.isFinite(ground)&&safe(zone,seed,u,v)
 }
 if(stands(x,z))return {x,z}
 for(let r=1;r<=reach;r++)for(let i=0;i<16;i++){
  const a=i/16*Math.PI*2,u=Math.round((x+r*Math.sin(a))*1000)/1000,v=Math.round((z+r*Math.cos(a))*1000)/1000
  if(stands(u,v))return {x:u,z:v}
 }
 return null
}
