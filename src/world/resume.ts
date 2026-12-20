import {ids,type Region} from './terrain.ts'
import {ground} from './journey.ts'

export type Spot={zone:Region,seed:number,x:number,z:number,yaw:number}

export function readSpot(value:unknown):Spot|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null
 const {zone,seed,x,z,yaw}=value as Spot
 if(!ids.includes(zone)||!Number.isInteger(seed)||seed<0||seed>99||(zone==='home'&&seed!==0))return null
 if(![x,z,yaw].every(Number.isFinite)||Math.abs(x)>=220||Math.abs(z)>=220||Math.abs(yaw)>2*Math.PI)return null
 if(!Number.isFinite(ground(zone,seed,x,z)))return null
 return {zone,seed,x,z,yaw}
}
